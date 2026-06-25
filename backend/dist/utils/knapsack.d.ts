export interface KnapsackItem<T> {
    id: number;
    weight: number;
    value: number;
    original: T;
}
export interface KnapsackResult<T> {
    maxValue: number;
    totalWeight: number;
    selectedItems: T[];
}
/**
 * Solves the 0/1 Knapsack Problem using Dynamic Programming.
 * Time Complexity: O(N * capacity)
 * Space Complexity: O(N * capacity) (necessary for backtracking the selected items)
 *
 * @param items Array of KnapsackItem
 * @param capacity The weight capacity (mapped from MechanicHours)
 */
export declare function solveKnapsack<T>(items: KnapsackItem<T>[], capacity: number): KnapsackResult<T>;
