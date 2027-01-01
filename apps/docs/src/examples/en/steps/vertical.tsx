import { Steps } from '@ifhover/leaf-ui';
import { Mail, Rocket, User, Users } from 'lucide-react';

const items = [
  { title: 'Your details', description: 'Enter your name and email', icon: <User /> },
  { title: 'Verify your email', description: 'Enter the code we sent you', icon: <Mail /> },
  { title: 'Invite your team', description: 'Add teammates to the workspace', icon: <Users /> },
  { title: 'Get started', description: 'Create your first project', icon: <Rocket /> },
];

export function StepsVertical() {
  return <Steps aria-label="Workspace setup" direction="vertical" current={3} items={items} />;
}
