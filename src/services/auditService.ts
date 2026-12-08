import { AuditAction, AuditLogEntry, Role } from '../types';
import { readCollection, simulateLatency, writeCollection } from './storage';

interface RecordAuditInput {
  actorId: string;
  actorName: string;
  actorRole: Role | 'system';
  action: AuditAction;
  targetType: AuditLogEntry['targetType'];
  targetId: string;
  summary: string;
  metadata?: Record<string, string | number | boolean>;
}

export function recordAuditEvent(input: RecordAuditInput): AuditLogEntry {
  const logs = readCollection<AuditLogEntry[]>('AUDIT', []);
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...input,
  };
  const updated = [entry, ...logs].slice(0, 200);
  writeCollection('AUDIT', updated, 'audit');
  return entry;
}

export async function listAuditLogs(): Promise<AuditLogEntry[]> {
  await simulateLatency(90);
  const logs = readCollection<AuditLogEntry[]>('AUDIT', []);
  return [...logs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}
