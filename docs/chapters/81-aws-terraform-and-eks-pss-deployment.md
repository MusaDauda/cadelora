# AWS Terraform IaC, EKS `restricted` PSS and NetworkPolicy

Cadelora's production cloud footprint (`infra/terraform/` and `infra/kubernetes/`) deploys onto AWS using **RDS PostgreSQL 18 Multi-AZ**, **ElastiCache Redis 7**, **Amazon S3**, **AWS KMS**, **AWS SES / Postmark**, and **Amazon EKS** enforcing Kubernetes **Pod Security Standards (`restricted`)**, default-deny **`NetworkPolicy`**, **PodDisruptionBudgets**, and separated **HTTP + gRPC ALB readiness**.

## 1. Terraform RDS PG 18, ElastiCache Redis, KMS & IAM (`infra/terraform/`)

```hcl
resource "aws_kms_key" "cadelora_data" {
  description             = "Cadelora ${var.env} data encryption key"
  deletion_window_in_days = 30
  enable_key_rotation     = true
}

resource "aws_db_instance" "cadelora_pg18" {
  identifier                          = "cadelora-${var.env}-pg18"
  engine                              = "postgres"
  engine_version                      = "18.0"
  instance_class                      = var.pg_instance_class
  allocated_storage                   = var.pg_allocated_gb
  max_allocated_storage               = var.pg_max_gb
  storage_encrypted                   = true
  kms_key_id                          = aws_kms_key.cadelora_data.arn
  multi_az                            = true
  publicly_accessible                 = false
  vpc_security_group_ids              = [aws_security_group.rds_private.id]
  db_subnet_group_name                = aws_db_subnet_group.private_data.name
  backup_retention_period             = 35
  deletion_protection                 = true
  iam_database_authentication_enabled = true
}

resource "aws_elasticache_replication_group" "cadelora_redis" {
  replication_group_id       = "cadelora-${var.env}-redis"
  description                = "Cadelora RunBudget and session revocation Redis"
  engine                     = "redis"
  engine_version             = "7.1"
  node_type                  = var.redis_node_type
  num_cache_clusters         = 2
  automatic_failover_enabled = true
  at_rest_encryption_enabled = true
  transit_encryption_enabled = true
  kms_key_id                 = aws_kms_key.cadelora_data.arn
  subnet_group_name          = aws_elasticache_subnet_group.private_data.name
  security_group_ids         = [aws_security_group.redis_private.id]
}

resource "aws_s3_bucket" "cadelora_artifacts" {
  bucket = "cadelora-${var.env}-artifacts-${var.account_id}"
}

resource "aws_s3_bucket_public_access_block" "cadelora_artifacts" {
  bucket                  = aws_s3_bucket.cadelora_artifacts.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "cadelora_artifacts" {
  bucket = aws_s3_bucket.cadelora_artifacts.id
  rule {
    apply_server_side_encryption_by_default {
      kms_master_key_id = aws_kms_key.cadelora_data.arn
      sse_algorithm     = "aws:kms"
    }
  }
}

resource "aws_iam_policy" "api_rds_iam_connect" {
  name = "cadelora-${var.env}-api-rds-iam"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = ["rds-db:connect"]
        Resource = ["arn:aws:rds-db:${var.region}:${var.account_id}:dbuser:${aws_db_instance.cadelora_pg18.resource_id}/cadelora_api"]
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject", "s3:ListBucket"]
        Resource = [aws_s3_bucket.cadelora_artifacts.arn, "${aws_s3_bucket.cadelora_artifacts.arn}/*"]
      }
    ]
  })
}
```

## 2. Kubernetes Namespace, `restricted` PSS, Deployments & `PodDisruptionBudget`

Every Cadelora namespace enforces `pod-security.kubernetes.io/enforce: restricted`. Every container runs as non-root (`runAsNonRoot: true`, `runAsUser: 65532`), drops all Linux capabilities (`drop: ["ALL"]`), sets `readOnlyRootFilesystem: true`, and mounts no automounted service account tokens unless explicitly required for IRSA/Pod Identity.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: cadelora-prod
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/audit: restricted
    pod-security.kubernetes.io/warn: restricted
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cadelora-api
  namespace: cadelora-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app.kubernetes.io/name: cadelora-api
  template:
    metadata:
      labels:
        app.kubernetes.io/name: cadelora-api
    spec:
      serviceAccountName: cadelora-api-sa
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 90
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: api
          image: ghcr.io/cadelora/cadelora-api:v1.0.0
          ports:
            - name: http
              containerPort: 8090
            - name: grpc
              containerPort: 18090
          lifecycle:
            preStop:
              exec:
                command: ["/bin/sh", "-c", "sleep 15"]
          readinessProbe:
            grpc:
              port: 18090
              service: cadelora.v1.OperationsService
            periodSeconds: 5
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cadelora-worker
  namespace: cadelora-prod
spec:
  replicas: 4
  selector:
    matchLabels:
      app.kubernetes.io/name: cadelora-worker
  template:
    metadata:
      labels:
        app.kubernetes.io/name: cadelora-worker
    spec:
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 90
      nodeSelector:
        cadelora.io/pool-isolation: workers
      securityContext:
        runAsNonRoot: true
        runAsUser: 65532
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: worker
          image: ghcr.io/cadelora/cadelora-worker:v1.0.0
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
```

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: cadelora-api-pdb
  namespace: cadelora-prod
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app.kubernetes.io/name: cadelora-api
```

### Graceful Termination Budget (`90s`) vs. Abrupt Node Failure

1. **Graceful Eviction (`90s`):** `preStop` sleeps `15s` while readiness flips to `NOT_SERVING` so AWS ALB / kube-proxy stops sending new HTTP/gRPC traffic; `cadelora-api` and `cadelora-worker` drain in-flight RPCs/attempts for up to `60s` (`DrainInstance`), leaving a `15s` safety margin before `SIGKILL`.
2. **Abrupt Node Loss (No Graceful Signal):** If an EC2 instance vanishes due to power/hardware fault, `preStop` and `DrainInstance` never run. Recovery depends strictly on PostgreSQL `lease_expires_at` expiration (`<= 30s`), `cadelora-scheduler` reaper cleanup, and downstream `fencing_token` rejection.

## 3. Zero-Trust `NetworkPolicy` (Workers Isolated from PG & Redis)

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-worker-to-data-plane
  namespace: cadelora-prod
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: cadelora-worker
  policyTypes:
    - Egress
  egress:
    - to:
        - podSelector:
            matchLabels:
              app.kubernetes.io/name: cadelora-api
      ports:
        - protocol: TCP
          port: 18090
    - to:
        - namespaceSelector: {}
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
```

Notice that `cadelora-worker` pods are physically blocked at the CNI packet-filter layer from reaching RDS PostgreSQL (`5432`/`55004`), Redis (`6379`/`4379`), or EKS IMDS (`169.254.169.254`)! Dedicated worker node groups also separate untrusted/customer-facing handler pools from trusted control-plane nodes.

## 4. AWS ALB Ingress Split (`HTTP :8090` + `gRPC :18090`)

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: cadelora-grpc-ingress
  namespace: cadelora-prod
  annotations:
    alb.ingress.kubernetes.io/backend-protocol-version: GRPC
    alb.ingress.kubernetes.io/healthcheck-path: /cadelora.v1.OperationsService/Ready
    alb.ingress.kubernetes.io/success-codes: "0"
spec:
  ingressClassName: alb
  rules:
    - host: grpc.cadelora.example
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: cadelora-api
                port:
                  number: 18090
```
