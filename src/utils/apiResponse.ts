export const apiResponse = <T>(data: T, message = 'success') => ({
  success: true,
  message,
  data
});
