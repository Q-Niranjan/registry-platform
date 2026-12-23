import type { RegisterFlattenedRecord } from "../../register/types";

const readRecordId = (record: RegisterFlattenedRecord): string | undefined => {
    const id = record.internal_record_id;
    return typeof id === "string" && id.length > 0 ? id : undefined;
};

export function mergeChangeRequestViewRecords(
    changePayload: RegisterFlattenedRecord[] | undefined | null,
    currentRegisterData: RegisterFlattenedRecord[] | undefined | null,
): RegisterFlattenedRecord[] | undefined | null {
    if (!changePayload?.length) return changePayload;
    if (!currentRegisterData?.length) return changePayload;

    const currentById = new Map<string, RegisterFlattenedRecord>();
    for (const record of currentRegisterData) {
        const id = readRecordId(record);
        if (id) currentById.set(id, record);
    }

    return changePayload.map((payloadRecord) => {
        const id = readRecordId(payloadRecord);
        const currentRecord = id ? currentById.get(id) : undefined;

        return currentRecord
            ? { ...currentRecord, ...payloadRecord }
            : payloadRecord;
    });
}
