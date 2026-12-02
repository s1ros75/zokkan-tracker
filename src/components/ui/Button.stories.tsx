import preview from '../../../.storybook/preview';
import { Button } from './Button';

const meta = preview.meta({
  title: 'UI/Button',
  component: Button,
  args: { children: '本棚に追加' },
});

export const Primary = meta.story({});

export const Secondary = meta.story({
  args: { variant: 'secondary', children: 'キャンセル' },
});

export const Disabled = meta.story({
  args: { disabled: true },
});
