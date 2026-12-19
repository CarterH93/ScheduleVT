import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { webcrypto } from "crypto";
import { HokieScheduler } from "../../Backend/HokieScheduler";
import { VTCourseStructure } from "../../Backend/Types";
import Home from "./Home";

jest.mock("../../Backend/VTTimetableAPI", () => ({
  getCRN: async (_year: number, _semester: string, id: number) => ({
    id,
    name: `Course ${id}`,
    schedule: {},
  }),
}));
jest.mock("../../components/Calendar", () => () => null);
jest.mock("../../components/ScheduleOption", () => ({
  default: ({ schedule }: { schedule: VTCourseStructure[] }) => (
    <div>{schedule.map((course) => course.name).join(", ")}</div>
  ),
  __esModule: true,
}));

// The project's jsdom version lacks crypto.randomUUID().
Object.defineProperty(window, "crypto", { value: webcrypto });

afterEach(() => {
  jest.restoreAllMocks();
});

async function addCRN(crn: string) {
  fireEvent.click(screen.getByRole("button", { name: "Add CRN" }));
  fireEvent.change(screen.getByLabelText("CRN:"), { target: { value: crn } });
  fireEvent.click(screen.getByRole("button", { name: "Add New CRN" }));
  await waitFor(() => expect(screen.queryByLabelText("CRN:")).toBeNull());
}

test("generates once per click and waits for another click after edits", async () => {
  const create = jest.spyOn(HokieScheduler.prototype, "createSchedules");
  render(<Home />);
  const generate = screen.getByRole("button", { name: "Generate Schedule" });

  await addCRN("12345");
  expect(create).not.toHaveBeenCalled();
  fireEvent.click(generate);
  expect(screen.getByText("Course 12345")).toBeTruthy();
  fireEvent.click(generate);
  expect(create).toHaveBeenCalledTimes(2);

  await addCRN("67890");
  expect(create).toHaveBeenCalledTimes(2);
  expect(screen.queryByText("Course 12345")).toBeNull();

  fireEvent.click(generate);
  expect(create).toHaveBeenCalledTimes(3);
  expect(screen.getByText("Course 12345, Course 67890")).toBeTruthy();
});

test("can retry after an error or an empty result without changing inputs", async () => {
  jest.spyOn(HokieScheduler.prototype, "createSchedules")
    .mockImplementationOnce(() => {
      throw new Error();
    })
    .mockReturnValueOnce([]);
  render(<Home />);
  const generate = screen.getByRole("button", { name: "Generate Schedule" });
  fireEvent.click(generate);
  expect(screen.getByText(/Add a class, CRN, or break/)).toBeTruthy();

  await addCRN("12345");
  fireEvent.click(generate);
  expect(screen.getByText(/Error generating schedules/)).toBeTruthy();
  fireEvent.click(generate);
  expect(screen.queryByText(/Error generating schedules/)).toBeNull();
  expect(screen.getByText(/No possible schedules/)).toBeTruthy();
  fireEvent.click(generate);
  expect(screen.queryByText(/No possible schedules/)).toBeNull();
  expect(screen.getByText("Course 12345")).toBeTruthy();
});
