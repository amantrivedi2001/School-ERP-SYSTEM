"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getEmployeeAttendance } from "@/lib/actions/employee"
import { toast } from "sonner"
import { format, subMonths, startOfDay, endOfDay, eachDayOfInterval, startOfMonth, endOfMonth, startOfWeek, endOfWeek, getMonth, getYear, addMonths, isSameMonth, isToday } from "date-fns"
import type { AttendanceDetailEntry } from "@/types/employee.d"
import { Badge } from "@/components/ui/badge"
import { Loader2, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react"

interface ProfileAttendanceProps {
  employeeId: string
}

export function ProfileAttendance({ employeeId }: ProfileAttendanceProps) {
  const [startDate, setStartDate] = useState(() => subMonths(new Date(), 1));
  const [endDate, setEndDate] = useState(() => new Date());
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [isLoading, setIsLoading] = useState(false)
  const [attendanceData, setAttendanceData] = useState<AttendanceDetailEntry[]>([])

  const initialFetchRef = useRef(false);

  const fetchAttendance = async () => {
    setIsLoading(true)

    try {
      const result = await getEmployeeAttendance(employeeId, startOfDay(startDate), endOfDay(endDate))

      if (result?.status === "SUCCESS" && result.data) {
        const attendanceArray = result.data || []
        setAttendanceData(attendanceArray)

        toast.success("Attendance data loaded successfully")
      } else {
        toast.error(result?.message || "Failed to fetch attendance data")
        setAttendanceData([])
      }
    } catch (error) {
      toast.error("An error occurred while fetching attendance data")
      console.error(error)
      setAttendanceData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!initialFetchRef.current && !isLoading) {
      initialFetchRef.current = true;
      fetchAttendance();
    }
  }, [isLoading]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Attendance Calendar</CardTitle>
          <CardDescription>View your attendance records for the selected date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-end justify-center gap-4 mb-4">
            <div className="grid gap-2">
              <label htmlFor="start-date" className="text-sm font-medium">Start Date</label>
              <Input
                id="start-date"
                type="date"
                value={format(startDate, "yyyy-MM-dd")}
                onChange={(e) => setStartDate(new Date(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="end-date" className="text-sm font-medium">End Date</label>
              <Input
                id="end-date"
                type="date"
                value={format(endDate, "yyyy-MM-dd")}
                onChange={(e) => setEndDate(new Date(e.target.value))}
                className="w-full"
              />
            </div>
            <Button onClick={() => fetchAttendance()} disabled={isLoading} className="w-full md:w-auto">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </>
              )}
            </Button>
          </div>

          <div className="rounded-md border p-4">
            <div className="flex items-center justify-between mb-4">
              <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h3 className="text-lg font-semibold text-center">
                {format(currentMonth, "MMMM yyyy")} - {format(addMonths(currentMonth, 1), "MMMM yyyy")}
              </h3>
              <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1].map((monthOffset) => {
                const monthToDisplay = addMonths(currentMonth, monthOffset);
                const firstDayOfMonth = startOfMonth(monthToDisplay);
                const lastDayOfMonth = endOfMonth(monthToDisplay);

                const daysInMonth = eachDayOfInterval({
                  start: startOfWeek(firstDayOfMonth),
                  end: endOfWeek(lastDayOfMonth),
                });

                return (
                  <div key={monthOffset}>
                    <h3 className="text-md font-semibold text-center mb-4">
                      {format(monthToDisplay, "MMMM")}
                    </h3>
                    <div className="grid grid-cols-7 gap-2">
                      {daysInMonth.map((day) => {
                        const dateStr = format(day, "yyyy-MM-dd");
                        const attendance = attendanceData.find((a) => {
                          const attendanceDate =
                            typeof a.date === "string" ? a.date.split("T")[0] : format(new Date(a.date), "yyyy-MM-dd");
                          return attendanceDate === dateStr;
                        });

                        let dayClassName = "size-8 flex items-center justify-center rounded-full text-sm";

                        if (!isSameMonth(day, monthToDisplay)) {
                          dayClassName += " text-muted-foreground opacity-50";
                        } else if (attendance) {
                          if (attendance.isPresent) {
                            dayClassName += " bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
                          } else if (attendance.isHoliday) {
                            dayClassName += " bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
                          } else if (attendance.isLeave) {
                            dayClassName += " bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
                          } else {
                            dayClassName += " bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
                          }
                        } else if (isToday(day)) {
                          dayClassName += " bg-accent text-accent-foreground";
                        }

                        return (
                          <div key={day.toString()} className={dayClassName}>
                            {format(day, "d")}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
              <span className="text-xs">Present</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-1"></div>
              <span className="text-xs">Absent</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-blue-500 mr-1"></div>
              <span className="text-xs">Holiday</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-yellow-500 mr-1"></div>
              <span className="text-xs">Leave</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : attendanceData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 px-4 text-left">Date</th>
                    <th className="py-2 px-4 text-left">Status</th>
                    <th className="py-2 px-4 text-left">Clock In</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceData.map((attendance) => (
                    <tr key={attendance.attendanceId} className="border-b">
                      <td className="py-2 px-4">
                        {typeof attendance.date === "string"
                          ? format(new Date(attendance.date), "PPP")
                          : format(attendance.date, "PPP")}
                      </td>
                      <td className="py-2 px-4">
                        {attendance.isHoliday ? (
                          <Badge variant="secondary" className={"bg-blue-500 text-white"}>Holiday</Badge>
                        ) : attendance.isLeave ? (
                          <Badge
                            variant="outline"
                            className="bg-yellow-300 text-yellow-800 hover:bg-yellow-500/80 dark:bg-yellow-500/40 dark:text-yellow-200"
                          >
                            Leave
                          </Badge>
                        ) : attendance.isPresent ? (
                          <Badge variant="default" className={"bg-green-500 dark:text-black"}>Present</Badge>
                        ) : (
                          <Badge variant="default" className={"bg-red-500 text-white"}>Absent</Badge>
                        )}
                      </td>
                      <td className="py-2 px-4">
                        {attendance.clockInTime ? attendance.clockInTime : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center py-8 text-muted-foreground">
              No attendance records found for the selected date range
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
