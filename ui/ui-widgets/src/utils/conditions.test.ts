import { describe, expect, it } from 'vitest';
import { shouldRequireWidget, shouldShowWidget } from './conditions';
import type { WidgetOptions } from '../types';

const RECORD_STATUS = 'record_status';
const HAS_NATIONAL_ID = 'has_national_id';

const valuesFor = (recordStatus: string, hasNationalId: boolean) => ({
  record_status: recordStatus,
  has_national_id: hasNationalId,
});

describe('shouldShowWidget', () => {
  it('keeps a single show rule working', () => {
    const options: WidgetOptions = {
      action: 'show',
      condition: {
        field: HAS_NATIONAL_ID,
        value: true,
        operator: 'equals',
      },
    };

    expect(shouldShowWidget(options, valuesFor('INACTIVE', true))).toBe(true);
    expect(shouldShowWidget(options, valuesFor('ACTIVE', false))).toBe(false);
  });

  it('keeps show and require as independent actions', () => {
    const options: WidgetOptions = {
      actions: [
        {
          action: 'show',
          condition: {
            field: HAS_NATIONAL_ID,
            value: true,
            operator: 'equals',
          },
        },
        {
          action: 'require',
          condition: {
            field: HAS_NATIONAL_ID,
            value: true,
            operator: 'equals',
          },
        },
      ],
    };

    expect(shouldShowWidget(options, valuesFor('ACTIVE', true))).toBe(true);
    expect(shouldRequireWidget(options, valuesFor('ACTIVE', true), false)).toBe(true);
    expect(shouldShowWidget(options, valuesFor('ACTIVE', false))).toBe(false);
  });

  it('evaluates explicit and/or conditions', () => {
    const andOptions: WidgetOptions = {
      actions: [
        {
          action: 'show',
          condition: {
            and: [
              {
                field: RECORD_STATUS,
                value: 'ACTIVE',
                operator: 'equals',
              },
              {
                field: HAS_NATIONAL_ID,
                value: true,
                operator: 'equals',
              },
            ],
          },
        },
      ],
    };

    expect(shouldShowWidget(andOptions, valuesFor('ACTIVE', true))).toBe(true);
    expect(shouldShowWidget(andOptions, valuesFor('INACTIVE', true))).toBe(false);
    expect(shouldShowWidget(andOptions, valuesFor('ACTIVE', false))).toBe(false);

    const orOptions: WidgetOptions = {
      actions: [
        {
          action: 'show',
          condition: {
            or: [
              {
                field: RECORD_STATUS,
                value: 'ACTIVE',
                operator: 'equals',
              },
              {
                field: HAS_NATIONAL_ID,
                value: true,
                operator: 'equals',
              },
            ],
          },
        },
      ],
    };

    expect(shouldShowWidget(orOptions, valuesFor('INACTIVE', true))).toBe(true);
    expect(shouldShowWidget(orOptions, valuesFor('ACTIVE', false))).toBe(true);
    expect(shouldShowWidget(orOptions, valuesFor('INACTIVE', false))).toBe(false);
  });

  it('evaluates explicit and conditions with n fields', () => {
    const options: WidgetOptions = {
      actions: [
        {
          action: 'show',
          condition: {
            and: [
              {
                field: RECORD_STATUS,
                value: 'ACTIVE',
                operator: 'equals',
              },
              {
                field: HAS_NATIONAL_ID,
                value: true,
                operator: 'equals',
              },
              {
                field: 'foundational_id',
                operator: 'notEmpty',
              },
            ],
          },
        },
      ],
    };

    expect(
      shouldShowWidget(options, {
        ...valuesFor('ACTIVE', true),
        foundational_id: '123456789012',
      }),
    ).toBe(true);
    expect(
      shouldShowWidget(options, {
        ...valuesFor('ACTIVE', true),
        foundational_id: '',
      }),
    ).toBe(false);
  });

  it('evaluates nested and/or conditions together', () => {
    const options: WidgetOptions = {
      actions: [
        {
          action: 'show',
          condition: {
            and: [
              {
                field: RECORD_STATUS,
                value: 'ACTIVE',
                operator: 'equals',
              },
              {
                or: [
                  {
                    field: HAS_NATIONAL_ID,
                    value: true,
                    operator: 'equals',
                  },
                  {
                    field: 'foundational_id',
                    operator: 'notEmpty',
                  },
                ],
              },
              {
                field: 'country_code',
                value: 'ET',
                operator: 'equals',
              },
            ],
          },
        },
      ],
    };

    expect(
      shouldShowWidget(options, {
        ...valuesFor('ACTIVE', true),
        foundational_id: '',
        country_code: 'ET',
      }),
    ).toBe(true);
    expect(
      shouldShowWidget(options, {
        ...valuesFor('ACTIVE', false),
        foundational_id: '123456789012',
        country_code: 'ET',
      }),
    ).toBe(true);
    expect(
      shouldShowWidget(options, {
        ...valuesFor('ACTIVE', false),
        foundational_id: '',
        country_code: 'ET',
      }),
    ).toBe(false);
    expect(
      shouldShowWidget(options, {
        ...valuesFor('INACTIVE', true),
        foundational_id: '123456789012',
        country_code: 'ET',
      }),
    ).toBe(false);
    expect(
      shouldShowWidget(options, {
        ...valuesFor('ACTIVE', true),
        foundational_id: '123456789012',
        country_code: 'KE',
      }),
    ).toBe(false);
  });
});
