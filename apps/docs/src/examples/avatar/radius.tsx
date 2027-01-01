import { Avatar, AvatarGroup, Flex, Slider } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import { useState } from 'react';

export function AvatarRadius() {
  const [radius, setRadius] = useState(14);

  return (
    <Flex direction="column" gap="lg">
      <AvatarGroup variant="tilted" size={56} radius={radius} maxCount={3} aria-label="团队成员">
        <Avatar src={withBase('/media/avatar-ning.webp')} alt="小宁" />
        <Avatar src={withBase('/media/avatar-lin.webp')} alt="小林" />
        <Avatar src={withBase('/media/artwork-coast.webp')} alt="小屿" />
        <Avatar src={withBase('/media/artwork-valley.webp')} alt="云川" />
        <Avatar src={withBase('/media/avatar-sky.webp')} alt="亦舟" />
      </AvatarGroup>
      <Slider
        aria-label="头像圆角"
        max={28}
        value={radius}
        onChange={setRadius}
        tooltip={{ formatter: (value) => `${value}px` }}
      />
    </Flex>
  );
}
