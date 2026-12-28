import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { getApiStatus } from "./apiStatus";

describe("getApiStatus", () => {
  it("is loading until the first answer", () => {
    expect(getApiStatus(false, undefined)).toBe("loading");
  });

  it("is connected once the API answers", () => {
    expect(getApiStatus(true, undefined)).toBe("connected");
  });

  it("is failed when a check fails", () => {
    const error = new AxiosError("Network Error", "ERR_NETWORK");
    expect(getApiStatus(false, error)).toBe("failed");
  });

  it("is failed when a later check fails, despite an earlier answer", () => {
    const error = new AxiosError("Network Error", "ERR_NETWORK");
    expect(getApiStatus(true, error)).toBe("failed");
  });

  it("is still loading when a check times out, as the API may be waking up", () => {
    const error = new AxiosError("timeout exceeded", "ECONNABORTED");
    expect(getApiStatus(false, error)).toBe("loading");
  });
});
