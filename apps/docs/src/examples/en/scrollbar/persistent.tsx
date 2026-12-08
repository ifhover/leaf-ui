import { Flex, Scrollbar } from '@ifhover/leaf-ui';

const tracks = [
  { persistent: false, label: 'Overlay', name: 'Overlay track' },
  { persistent: true, label: 'Reserved space', name: 'Reserved track' },
] as const;
const options = Array.from({ length: 12 }, (_, index) => index + 1);

export function ScrollbarPersistent() {
  return (
    <Flex direction="column" gap="lg">
      {tracks.map((track) => (
        <Flex key={track.name} direction="column" gap="sm">
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{track.label}</span>
          <Scrollbar
            persistent={track.persistent}
            scrollbar="always"
            orientation="vertical"
            height={160}
            aria-label={track.name}
          >
            <Flex direction="column" gap="sm">
              {options.map((option) => (
                <span key={option}>Option {option}</span>
              ))}
            </Flex>
          </Scrollbar>
        </Flex>
      ))}
    </Flex>
  );
}
