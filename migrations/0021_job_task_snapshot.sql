ALTER TABLE cadelora.jobs ADD COLUMN IF NOT EXISTS task_kind TEXT NOT NULL DEFAULT '';
ALTER TABLE cadelora.jobs ADD COLUMN IF NOT EXISTS task_config JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE cadelora.jobs j
SET task_kind = t.kind, task_config = t.config
FROM cadelora.tasks t
WHERE j.task_kind = '' AND t.org_id = j.org_id AND t.name = j.task;
