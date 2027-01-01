import { Flex, Loading } from '@ifhover/leaf-ui';

export function LoadingBasic() {
  return (
    <Flex align="center" gap="lg">
      <Loading />
      <Loading variant="dots" />
      <Loading variant="wave" />
    </Flex>
  );
}
