// Beginner explanations for the applied handbook labs.
export const appliedExplanations = {
  "input-records": [
    [
      "Parsing with from_chars",
      "std::from_chars converts a range of characters to a numeric value without requiring a null terminator or allocating a new string. It returns both an error code and a pointer to the first character it did not consume. A successful prefix conversion does not necessarily mean the whole input is valid.",
      "For a platform field of 12x, from_chars can read 12 successfully and leave its pointer at x. Accept the number only if the error code indicates success, the returned pointer equals the end, and the value meets your domain rules. Out-of-range numbers must also be rejected."
    ],
    [
      "Stream state and line input",
      "An input stream tracks whether reading succeeded, reached end of input or encountered an error. std::getline reads a complete line rather than stopping at whitespace like ordinary formatted string extraction. The application must still parse and validate the fields it receives.",
      "For Central Park,6, getline preserves the space in the station name. Find the comma and validate the two fields independently. If a row has no comma, reject it rather than updating the timetable with incomplete data. More complex CSV formats require a parser that handles quoting and escaping."
    ],
    [
      "Versioned serialization",
      "Serialization converts an application's data into a defined representation that can be stored or transmitted. A version identifies which format the reader should expect, and explicit fields avoid depending on the compiler's object layout, padding or pointer addresses.",
      "The record 1 42 6 can mean version 1, route 42, platform 6. Read and validate the version before interpreting the remaining fields, then construct the in-memory object. Unknown versions or incomplete records need a defined error or migration path."
    ]
  ],
  "inventory-service": [
    [
      "Domain invariants",
      "An invariant is a rule that must remain true whenever an object is in a valid observable state. A class enforces it by validating inputs and restricting direct access to its representation. A failed operation should not leave the object in an invalid or partially updated state.",
      "A stock object with two seats must reject a request for three and keep two available. It must also reject zero or negative requests. A private seat count and a validated reserve function keep callers from bypassing these rules."
    ],
    [
      "Atomic reservation",
      "An atomic reservation is a logical operation whose check and update cannot be interleaved with another conflicting reservation. Separate thread-safe reads and writes are not enough, because the state can change between them. Protect the whole transaction using the appropriate shared coordination mechanism.",
      "When two customers request the last seat, one worker acquires a mutex, checks seats > 0, decrements and releases it. The next worker sees zero and fails. For multiple processes or machines, use a storage-level transaction or conditional update rather than relying on a process-local mutex."
    ],
    [
      "Repository boundary and test doubles",
      "A repository interface separates business rules from data storage. The service depends on a contract rather than a specific database client, allowing another implementation to be supplied in tests. A test double stands in for the real dependency and returns controlled results.",
      "A booking service can accept Inventory& and call takeSeat(). A fake that returns false lets a unit test verify the sold-out response without a database. A fake returning true tests success. Integration tests are still needed to verify the real storage implementation."
    ]
  ],
  "interview-algorithms": [
    [
      "Binary search on a half-open interval",
      "Binary search repeatedly discards a portion of a sorted search range using a comparison. A half-open interval [first,last) includes first but excludes last, so an empty interval has first == last. The invariant for lower bound is that discarded left elements are too small and discarded right elements are qualifying candidates.",
      "For departures 8,10,14,18 and target 12, inspect 14 and keep it as a candidate while searching left. After ruling out 10, the bounds meet at index 2. On a random-access array the search takes O(log n) time and iterative O(1) extra space. The final bound may equal the array size."
    ],
    [
      "Breadth-first search",
      "Breadth-first search explores a graph in layers using a FIFO queue. Starting at distance zero, it discovers every reachable neighbor at distance one before discovering nodes at distance two. This gives shortest paths by edge count for an unweighted graph, or one where all edges have the same positive weight.",
      "If A connects to B and C, and both connect to D, enqueue B and C with distance 1. The first of them to discover D sets distance 2 and enqueues it. Mark D discovered immediately so it is not queued again. With adjacency lists, time is O(V + E) and extra space is O(V)."
    ],
    [
      "Least recently used cache",
      "An LRU cache has a fixed capacity and removes the entry that has gone longest without access when it needs space. A doubly linked list maintains access order, and a hash map locates list nodes without scanning. Moving a node to the front records a hit without rebuilding the list.",
      "With capacity two, accesses A, B, A, C evict B because A was accessed more recently. A list plus unordered_map supports average O(1) lookup, promotion and eviction, with O(capacity) storage. Account for worst-case hashing and handle capacity zero explicitly."
    ]
  ]
};
