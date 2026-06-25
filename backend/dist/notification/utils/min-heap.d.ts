export declare class MinHeap<T> {
    private heap;
    private compare;
    constructor(compare: (a: T, b: T) => number);
    size(): number;
    peek(): T | null;
    insert(value: T): void;
    extractMin(): T | null;
    toSortedArray(): T[];
    private bubbleUp;
    private sinkDown;
}
