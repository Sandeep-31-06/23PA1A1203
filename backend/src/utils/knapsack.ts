export interface KnapsackItem<T> {
  id: number;
  weight: number; // mapped from Duration
  value: number; // mapped from Impact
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
export function solveKnapsack<T>(items: KnapsackItem<T>[], capacity: number): KnapsackResult<T> {
  const n = items.length;

  // Handle boundary cases
  if (n === 0 || capacity <= 0) {
    return {
      maxValue: 0,
      totalWeight: 0,
      selectedItems: [],
    };
  }

  // dp[i][w] stores the maximum value that can be obtained using
  // the first i items with a maximum weight capacity of w.
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  // Build the DP table
  for (let i = 1; i <= n; i++) {
    const currentItem = items[i - 1];
    const { weight, value } = currentItem;

    for (let w = 0; w <= capacity; w++) {
      if (weight <= w) {
        // Decide whether to include the item or exclude it
        dp[i][w] = Math.max(
          dp[i - 1][w], // Exclude
          dp[i - 1][w - weight] + value, // Include
        );
      } else {
        // Item is too heavy, exclude it
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Backtrack to find the selected items
  const selectedItems: T[] = [];
  let w = capacity;
  let totalWeight = 0;

  for (let i = n; i > 0; i--) {
    // If the value changed, the item was included
    if (dp[i][w] !== dp[i - 1][w]) {
      const item = items[i - 1];
      selectedItems.push(item.original);
      w -= item.weight;
      totalWeight += item.weight;
    }
  }

  // Reverse to maintain original chronological/input order
  selectedItems.reverse();

  return {
    maxValue: dp[n][capacity],
    totalWeight,
    selectedItems,
  };
}
