/**
 * Order lifecycle status
 * Used in: Order.status
 */
export enum OrderStatus {
    /** Order created, awaiting payment */
    PENDING = 'pending',
    /** Payment received, ready for fulfillment */
    PAID = 'paid',
    /** Order cancelled by user or system */
    CANCELLED = 'cancelled',
    /** Order completed and delivered */
    FULFILLED = 'fulfilled',
}