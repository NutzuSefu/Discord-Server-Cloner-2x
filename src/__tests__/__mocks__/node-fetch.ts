const nodeFetch = jest.fn().mockResolvedValue({
  buffer: jest.fn().mockResolvedValue(Buffer.from('mock-data')),
});

export default nodeFetch;
