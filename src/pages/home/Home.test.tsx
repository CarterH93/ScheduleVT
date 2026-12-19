import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { webcrypto } from "crypto";
import { HokieScheduler } from "../../Backend/HokieScheduler";
import { Semester, VTCourseStructure, VTSubject } from "../../Backend/Types";
import * as timetable from "../../Backend/VTTimetableAPI";
import Home from "./Home";

jest.mock("../../Backend/VTTimetableAPI", () => ({
  __esModule: true,
  getClass: async (_year: number, _semester: string, subject: string, courseNumber: number) => ({
    courses: [
      { id: 45678, subject, courseNumber, name: "Lecture", selected: true, schedule: {} },
    ],
  }),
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

test("looks up CRNs and classes for the selected term and keeps drafts separate", async () => {
  const getCRN = jest.spyOn(timetable, "getCRN");
  const getClass = jest.spyOn(timetable, "getClass");
  render(<Home />);
  const term = screen.getByRole("combobox", { name: "Term" }) as HTMLSelectElement;
  const generate = screen.getByRole("button", { name: "Generate Schedule" });
  expect(term.value).toBe("Spring 2027");
  expect(Array.from(term.options, (option) => option.value).slice(-4)).toEqual([
    "Winter 2030",
    "Spring 2030",
    "Summer 2030",
    "Fall 2030",
  ]);

  await addCRN("12345");
  fireEvent.click(generate);
  expect(screen.getByText("Course 12345")).toBeTruthy();

  fireEvent.change(term, { target: { value: "Fall 2030" } });
  expect(screen.queryByText("Course 12345")).toBeNull();
  fireEvent.click(generate);
  expect(screen.getByText(/Add a class, CRN, or break/)).toBeTruthy();
  await addCRN("67890");
  expect(getCRN).toHaveBeenLastCalledWith(2030, Semester.Fall, 67890);

  fireEvent.click(screen.getByRole("button", { name: "Add Class" }));
  fireEvent.change(screen.getByLabelText("Course Number"), { target: { value: "1114" } });
  fireEvent.click(screen.getByRole("button", { name: "Find Class" }));
  fireEvent.click(await screen.findByRole("button", { name: "Add Selections" }));
  expect(getClass).toHaveBeenCalledWith(2030, Semester.Fall, VTSubject.AAD, 1114);
  expect(screen.getByText("CRN: 45678")).toBeTruthy();
  fireEvent.click(generate);
  expect(screen.getByText("Course 67890, Lecture")).toBeTruthy();

  fireEvent.change(term, { target: { value: "Spring 2027" } });
  expect(screen.queryByText("CRN: 45678")).toBeNull();
  fireEvent.click(generate);
  expect(screen.getByText("Course 12345")).toBeTruthy();
});

test("ignores a late CRN result when the dialog closes and the term changes", async () => {
  const course = await timetable.getCRN(2027, Semester.Spring, 12345);
  let resolveLookup: (value: typeof course) => void;
  const pending = new Promise<typeof course>((resolve) => {
    resolveLookup = resolve;
  });
  jest.spyOn(timetable, "getCRN").mockReturnValueOnce(pending);
  render(<Home />);
  const term = screen.getByRole("combobox", { name: "Term" }) as HTMLSelectElement;
  const originalTerm = term.value;
  fireEvent.click(screen.getByRole("button", { name: "Add CRN" }));
  fireEvent.change(screen.getByLabelText("CRN:"), { target: { value: "12345" } });
  fireEvent.click(screen.getByRole("button", { name: "Add New CRN" }));
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  fireEvent.change(term, { target: { value: "Winter 2030" } });
  await act(async () => resolveLookup(course));
  const generate = screen.getByRole("button", { name: "Generate Schedule" });
  fireEvent.click(generate);
  expect(screen.getByText(/Add a class, CRN, or break/)).toBeTruthy();
  fireEvent.change(term, { target: { value: originalTerm } });
  fireEvent.click(generate);
  expect(screen.getByText(/Add a class, CRN, or break/)).toBeTruthy();
});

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
