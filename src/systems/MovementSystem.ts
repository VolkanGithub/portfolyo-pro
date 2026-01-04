// Mimar, kullanılmayan entityManager ve STRIDE import'ları ESLint hatasını önlemek için kaldırıldı. [cite: 2025-12-16]

class MovementSystem {
  update() {
    // Statik Grid aşamasında olduğumuz için burası şimdilik boş.
    // X-Ray etkileşimi geldiğinde burayı tekrar dolduracağız. [cite: 2025-12-16]
  }
}

export const movementSystem = new MovementSystem();