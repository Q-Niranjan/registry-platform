import { describe, expect, it } from 'vitest';
import { getWidgetValue, setWidgetValue } from './pathUtils';

const SECTION_REGISTER_ID = 'a1a4d25a-1cd4-4356-abac-985a0b3c6bcd';

describe('getWidgetValue', () => {
  it('reads the UUID data path and ignores a widget-id alias', () => {
    const values = {
      [SECTION_REGISTER_ID]: { first_name: 'Akash' },
      first_name: 'Alias',
    };

    expect(
      getWidgetValue(values, `${SECTION_REGISTER_ID}.first_name`, 'first_name'),
    ).toBe('Akash');
  });

  it('uses widget-id only when the widget has no data path', () => {
    expect(getWidgetValue({ first_name: 'Akash' }, undefined, 'first_name')).toBe('Akash');
  });
});

describe('setWidgetValue', () => {
  it('writes only the UUID data path', () => {
    const next = setWidgetValue(
      { [SECTION_REGISTER_ID]: { first_name: 'Akash' } },
      `${SECTION_REGISTER_ID}.first_name`,
      'first_name',
      'Ravi',
    );

    expect(next[SECTION_REGISTER_ID]).toEqual({ first_name: 'Ravi' });
    expect(next).not.toHaveProperty('first_name');
  });

  it('clears only the UUID data path', () => {
    const next = setWidgetValue(
      {
        [SECTION_REGISTER_ID]: { first_name: 'Akash' },
        first_name: 'Akash',
      },
      `${SECTION_REGISTER_ID}.first_name`,
      'first_name',
      undefined,
    );

    expect(next[SECTION_REGISTER_ID]).toEqual({});
    expect(next.first_name).toBe('Akash');
  });

  it('writes widget-id only when the widget has no data path', () => {
    const next = setWidgetValue({}, undefined, 'dialog-first-name', 'Akash');
    expect(next).toEqual({ 'dialog-first-name': 'Akash' });
  });
});
