export { User } from "./user";
export { Profile } from "./profile";
export { UserRole } from "./user-role";
export { Lesson } from "./lesson";
export { Test } from "./test";
export { Question } from "./question";
export { TestAttempt } from "./test-attempt";
export { QuestionAttempt } from "./question-attempt";
export { Course } from "./course";
export { PerformanceMetric } from "./performance-metric";
export { QuestionBank } from "./question-bank";
export { QuestionBankItem } from "./question-bank-item";

// Register associations once all models have been imported/initialized.
import "./associations";

export const initModels = (): void => {
  // Importing this module triggers model.init() for every model file and
  // then runs ./associations, which wires up all relations.
};
