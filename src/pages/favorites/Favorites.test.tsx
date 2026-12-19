import { fireEvent, render, screen } from "@testing-library/react";
import { formatFavorite, parseFavorite } from "../../Backend/favoriteSchedule";
import Favorites from "./Favorites";

const mockUpdate = jest.fn();
const mockCalendar = jest.fn();
let mockFavorites: string[];

jest.mock("../../hooks/useAuthContext", () => ({
  useAuthContext: () => ({ user: { uid: "student" } }),
}));
jest.mock("../../hooks/useDocument", () => ({
  useDocument: () => ({ document: { favoriteSchedules: mockFavorites } }),
}));
jest.mock("../../hooks/useFirestore", () => ({
  useFirestore: () => ({ updateDocument: mockUpdate }),
}));
jest.mock("react-schedule-view", () => ({
  ScheduleView: (props: unknown) => {
    mockCalendar(props);
    return null;
  },
}));

const times =
  "Monday: 10:10 AM - 11:00 AM, 5:30 PM - 8:00 PM; Wednesday: 10:10 AM - 11:00 AM";
const favorite =
  `Name: Intro to Software Design    CRN: 13474 \n Schedule: ${times}\n\n` +
  "Name: Online Course    CRN: 23456 \n Schedule: No scheduled times\n\n";
const olderFavorite =
  "Name: Lunch CRN: 1234567890123456 Schedule: Friday: 12:00 PM - 1:00 PM\n\n";

afterEach(() => {
  jest.restoreAllMocks();
});

test("shows each course and opens the same weekly calendar as generated schedules", () => {
  mockFavorites = [favorite, olderFavorite];
  render(<Favorites />);

  expect(screen.getByText("Intro to Software Design")).toBeTruthy();
  expect(screen.getByText("CRN: 13474")).toBeTruthy();
  expect(screen.getByText(`Schedule: ${times}`)).toBeTruthy();
  expect(screen.getByText("Online Course")).toBeTruthy();
  expect(screen.getByText("Schedule: No scheduled times")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Favorite/ })).toBeNull();
  expect(formatFavorite(parseFavorite(favorite)!)).toBe(favorite);

  const calendars = screen.getAllByRole("button", { name: "Show Calendar View" });
  fireEvent.click(calendars[0]);
  const days = mockCalendar.mock.calls[0][0].daySchedules;
  expect(days[0].events).toMatchObject([
    { title: "Intro to Software Design", startTime: 10 + 10 / 60, endTime: 11 },
    { title: "Intro to Software Design", startTime: 17.5, endTime: 20 },
  ]);
  expect(days[2].events).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("button", { name: "Close" })).toBeNull();

  fireEvent.click(calendars[1]);
  expect(mockCalendar.mock.calls[1][0].daySchedules[4].events).toMatchObject([
    { title: "Lunch", startTime: 12, endTime: 13 },
  ]);
  expect(mockUpdate).not.toHaveBeenCalled();
});

test("keeps unrecognized text readable and deletes only the confirmed favorite", () => {
  mockFavorites = ["Original saved text", favorite, olderFavorite];
  const confirm = jest.spyOn(window, "confirm")
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(true);
  render(<Favorites />);
  expect(screen.getByText("Original saved text")).toBeTruthy();
  const deleteSecond = screen.getAllByRole("button", { name: "Delete" })[1];
  fireEvent.click(deleteSecond);
  expect(mockUpdate).not.toHaveBeenCalled();
  fireEvent.click(deleteSecond);
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(mockUpdate).toHaveBeenCalledWith("student", {
    favoriteSchedules: ["Original saved text", olderFavorite],
  });
});
