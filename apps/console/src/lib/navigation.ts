import type { IconName } from '../components/ui'

export type NavItem = { label: string; path: string; icon: IconName }
export type NavGroup = { label: string; items: NavItem[] }

export const navGroups: NavGroup[] = [
  {
    label: 'Operations',
    items: [
      { label: 'Runs', path: '/', icon: 'runs' },
      { label: 'Assistant', path: '/assistant', icon: 'assistant' },
      { label: 'Tasks', path: '/tasks', icon: 'tasks' },
      { label: 'Actions', path: '/actions', icon: 'actions' },
      { label: 'Schedules', path: '/schedules', icon: 'schedules' },
      { label: 'Batches', path: '/batches', icon: 'batches' },
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      { label: 'Queues', path: '/queues', icon: 'queues' },
      { label: 'Workers', path: '/workers', icon: 'workers' },
      { label: 'Files', path: '/artifacts', icon: 'artifacts' },
      { label: 'Sandboxes', path: '/sandboxes', icon: 'sandboxes' },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { label: 'Notifications', path: '/notifications', icon: 'notifications' },
      { label: 'Usage & billing', path: '/usage-billing', icon: 'billing' },
      { label: 'Settings', path: '/settings', icon: 'settings' },
      { label: 'Audit log', path: '/audit', icon: 'audit' },
    ],
  },
]

export const navPages = navGroups.flatMap((group) => group.items)
