import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { AuditLogEvent } from '@repo/types';
import { AuditEvents } from './audit-logs.events';

// Every write-service used to build this same event shape and call
// `eventEmitter.emit(AuditEvents.LOG, ...)` directly, each with its own
// slightly different wrapper. Centralizing the emit call here means the
// event's wire shape only has to change in one place - the listener/
// persistence path in audit-logs.service.ts was already singular, this is
// the matching singular entry point on the producer side.
@Injectable()
export class AuditEmitter {
	constructor(private readonly eventEmitter: EventEmitter2) {}

	emit(event: AuditLogEvent) {
		this.eventEmitter.emit(AuditEvents.LOG, event);
	}
}
