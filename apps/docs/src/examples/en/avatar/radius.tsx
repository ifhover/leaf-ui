import { Avatar, AvatarGroup, Flex, Slider } from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import { useState } from 'react';

export function AvatarRadius() {
  const [radius, setRadius] = useState(14);

  return (
    <Flex direction="column" gap="lg">
      <AvatarGroup
        variant="tilted"
        size={56}
        radius={radius}
        maxCount={3}
        aria-label="Team members"
      >
        <Avatar src={withBase('/media/avatar-ning.webp')} alt="Ning" />
        <Avatar src={withBase('/media/avatar-lin.webp')} alt="Lin" />
        <Avatar src={withBase('/media/artwork-coast.webp')} alt="Isla" />
        <Avatar src={withBase('/media/artwork-valley.webp')} alt="Yun" />
        <Avatar src={withBase('/media/avatar-sky.webp')} alt="Yizhou" />
      </AvatarGroup>
      <Slider
        aria-label="Avatar radius"
        max={28}
        value={radius}
        onChange={setRadius}
        tooltip={{ formatter: (value) => `${value}px` }}
      />
    </Flex>
  );
}
