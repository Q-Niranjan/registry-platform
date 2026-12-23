import { describe, expect, it } from 'vitest';
import { applySectionEditSnapshot, captureSectionEditSnapshot } from './sectionRevert';
import type { SectionConfig } from '../types';

const SECTION_REGISTER_ID = 'a1a4d25a-1cd4-4356-abac-985a0b3c6bcd';

const section: SectionConfig = {
  'section-id': 'personal',
  panels: [
    {
      'panel-id': 'personal-panel',
      widgets: [
        {
          widget: 'text',
          'widget-id': 'first_name',
          'widget-type': 'input',
          'widget-data-path': `${SECTION_REGISTER_ID}.first_name`,
        },
      ],
    },
  ],
};

describe('section edit snapshot', () => {
  it('captures and restores the UUID path without widget-id aliases', () => {
    const values = {
      [SECTION_REGISTER_ID]: { first_name: 'Akash' },
      first_name: 'Akash',
    };

    const snapshot = captureSectionEditSnapshot(values, section);
    expect(snapshot.dataPaths).toEqual([
      { path: `${SECTION_REGISTER_ID}.first_name`, value: 'Akash' },
    ]);
    expect(snapshot.widgetIds).toEqual({});

    const restored = applySectionEditSnapshot(
      { [SECTION_REGISTER_ID]: { first_name: 'Changed' }, first_name: 'Changed' },
      snapshot,
    );

    expect(restored[SECTION_REGISTER_ID]).toEqual({ first_name: 'Akash' });
  });
});
