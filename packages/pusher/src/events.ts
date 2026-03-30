// ── Channel naming conventions ──

/**
 * Channel for a specific job. Both driver and mechanic subscribe to this
 * during the lifecycle of a job.
 */
export const jobChannel = (jobId: string) => `job-${jobId}` as const;

/**
 * Channel for a specific mechanic. Used to push incoming job requests
 * to a mechanic who is online and nearby.
 */
export const mechanicChannel = (mechanicId: string) =>
  `mechanic-${mechanicId}` as const;

// ── Event names ──

export const PUSHER_EVENTS = {
  /** Fired when a job's status changes (pending -> matched -> en_route, etc.) */
  JOB_STATUS_UPDATED: "job:status-updated",
  /** Mechanic GPS update broadcast to the driver during an active job */
  JOB_MECHANIC_LOCATION: "job:mechanic-location",
  /** New job request pushed to a nearby mechanic */
  JOB_NEW_REQUEST: "job:new-request",
  /** Job was cancelled by driver or mechanic */
  JOB_CANCELLED: "job:cancelled",
} as const;

// ── Event payload types ──

export type JobStatusUpdatedPayload = {
  jobId: string;
  status: string;
  updatedAt: string;
};

export type JobMechanicLocationPayload = {
  jobId: string;
  mechanicId: string;
  lat: number;
  lng: number;
  timestamp: string;
};

export type JobNewRequestPayload = {
  jobId: string;
  driverName: string;
  issueType: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress: string | null;
  distanceKm: number;
};

export type JobCancelledPayload = {
  jobId: string;
  cancelledById: string;
  reason: string | null;
};

export type PusherEventMap = {
  [PUSHER_EVENTS.JOB_STATUS_UPDATED]: JobStatusUpdatedPayload;
  [PUSHER_EVENTS.JOB_MECHANIC_LOCATION]: JobMechanicLocationPayload;
  [PUSHER_EVENTS.JOB_NEW_REQUEST]: JobNewRequestPayload;
  [PUSHER_EVENTS.JOB_CANCELLED]: JobCancelledPayload;
};
