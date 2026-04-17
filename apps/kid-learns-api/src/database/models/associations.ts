import { PerformanceMetric } from "./performance-metric";
import { Profile } from "./profile";
import { Question } from "./question";
import { QuestionAttempt } from "./question-attempt";
import { Test } from "./test";
import { TestAttempt } from "./test-attempt";
import { User } from "./user";
import { UserRole } from "./user-role";

User.hasOne(Profile, { foreignKey: "userId" });
Profile.belongsTo(User, { foreignKey: "userId" });

User.hasMany(UserRole, { foreignKey: "userId" });
UserRole.belongsTo(User, { foreignKey: "userId" });

Test.hasMany(Question, { foreignKey: "testId", onDelete: "CASCADE" });
Question.belongsTo(Test, { foreignKey: "testId" });

Test.hasMany(TestAttempt, {
  foreignKey: "testId",
  onDelete: "CASCADE",
  as: "attempts",
});
TestAttempt.belongsTo(Test, { foreignKey: "testId", as: "test" });

User.hasMany(TestAttempt, { foreignKey: "studentId" });
TestAttempt.belongsTo(User, { foreignKey: "studentId", as: "student" });
TestAttempt.belongsTo(Profile, {
  foreignKey: "studentId",
  targetKey: "userId",
  as: "studentProfile",
});

PerformanceMetric.belongsTo(Profile, {
  foreignKey: "studentId",
  targetKey: "userId",
  as: "studentProfile",
});
PerformanceMetric.belongsTo(Test, { foreignKey: "testId", as: "perfTest" });

TestAttempt.hasMany(QuestionAttempt, {
  foreignKey: "attemptId",
  onDelete: "CASCADE",
});
QuestionAttempt.belongsTo(TestAttempt, { foreignKey: "attemptId" });
QuestionAttempt.belongsTo(Question, { foreignKey: "questionId" });
