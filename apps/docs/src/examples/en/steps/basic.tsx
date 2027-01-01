import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: 'Profile', description: 'Enter your details' },
  { title: 'ID check', description: 'Upload your ID' },
  { title: 'Bank details', description: 'Link your account' },
];

export function StepsBasic() {
  return <Steps aria-label="Account verification" items={items} current={1} />;
}
