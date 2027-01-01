import { Steps } from '@ifhover/leaf-ui';
import { Mail, Rocket, User, Users } from 'lucide-react';

const items = [
  { title: '个人信息', description: '填写姓名和邮箱', icon: <User /> },
  { title: '验证邮箱', description: '输入邮件中的验证码', icon: <Mail /> },
  { title: '邀请成员', description: '与团队成员协作', icon: <Users /> },
  { title: '开始使用', description: '创建第一个项目', icon: <Rocket /> },
];

export function StepsVertical() {
  return <Steps aria-label="设置工作区" direction="vertical" current={3} items={items} />;
}
