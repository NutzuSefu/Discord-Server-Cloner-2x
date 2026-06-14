jest.mock('../utils/func', () => ({
  configOptions2: { Debug: false, ignoreTickets: false },
  t: jest.fn((key: string) => key),
}));

jest.mock('node-fetch', () => jest.fn());

import { executeWithRetry } from '../src/index';

describe('src/index module', () => {
  describe('executeWithRetry', () => {
    it('should execute operation successfully on first try', async () => {
      const operation = jest.fn().mockResolvedValue(undefined);

      await executeWithRetry(operation);
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and succeed on second try', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockResolvedValueOnce(undefined);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation);
      consoleSpy.mockRestore();

      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry up to 3 times by default', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Always fails'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation);
      consoleSpy.mockRestore();

      expect(operation).toHaveBeenCalledTimes(3);
    });

    it('should respect custom retry count', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Always fails'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation, 5);
      consoleSpy.mockRestore();

      expect(operation).toHaveBeenCalledTimes(5);
    });

    it('should stop retrying after success', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('Fail 1'))
        .mockRejectedValueOnce(new Error('Fail 2'))
        .mockResolvedValueOnce(undefined);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation);
      consoleSpy.mockRestore();

      expect(operation).toHaveBeenCalledTimes(3);
    });

    it('should log error messages for each retry', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('Error 1'))
        .mockResolvedValueOnce(undefined);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('tentativa 1'),
        expect.any(Error)
      );
      consoleSpy.mockRestore();
    });

    it('should log final failure message when all retries exhausted', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Persistent error'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation, 2);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('2 tentativas')
      );
      consoleSpy.mockRestore();
    });

    it('should handle retry count of 1', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Fails'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      await executeWithRetry(operation, 1);
      consoleSpy.mockRestore();

      expect(operation).toHaveBeenCalledTimes(1);
    });
  });
});
