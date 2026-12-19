import type { SandboxCompDef } from '@/lib/corelab-sandbox/component-catalog';
import { Component3D } from './Component3D';

/**
 * Renders a stylized 3D component block.
 * Used in the component carousel and as drag preview.
 */
export function ComponentBlock({
  def,
  spinning = false,
  size = 'normal',
}: {
  def: SandboxCompDef;
  spinning?: boolean;
  size?: 'small' | 'normal';
}) {
  return <Component3D def={def} size={size} spinning={spinning} />;
}
