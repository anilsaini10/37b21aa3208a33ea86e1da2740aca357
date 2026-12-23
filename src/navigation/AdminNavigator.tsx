/** Admin role navigator: bottom tabs (Dashboard/Students/Teachers/More) + detail stack. */
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme} from '../core/theme';
import {Icon} from '../shared/components';
import type {AdminStackParamList, AdminTabParamList} from './types';
import {ScreenNames} from './ScreenNames';
import {floatingTabBarStyle} from './floatingTabBar';
import {TabHeader} from './TabHeader';
import {DashboardIcon, StudentIcon, TeacherIcon, SettingsIcon} from '../assets/svg/svgIcons';
import {useUnreadNotificationsCount} from '../features/communication/notifications.service';
import {PermissionGuard} from '../features/auth/PermissionGuard';
import {P} from '../core/config/permissions';

import {AdminDashboardScreen} from '../features/dashboard/screens/AdminDashboardScreen';
import {StudentsListScreen} from '../features/students/screens/StudentsListScreen';
import {StudentDetailScreen} from '../features/students/screens/StudentDetailScreen';
import {StudentFormScreen} from '../features/students/screens/StudentFormScreen';
import {TeacherFormScreen} from '../features/teachers/screens/TeacherFormScreen';
import {TeacherDetailScreen} from '../features/teachers/screens/TeacherDetailScreen';
import {TeacherEditScreen} from '../features/teachers/screens/TeacherEditScreen';
import {FeesListScreen} from '../features/fees/screens/FeesListScreen';
import {FeesStudentsListScreen} from '../features/fees/screens/FeesStudentsListScreen';
import {FeeReceiptScreen} from '../features/fees/screens/FeeReceiptScreen';
import {AttendanceReportScreen} from '../features/attendance/screens/AttendanceReportScreen';
import {ClassAttendanceScreen} from '../features/attendance/screens/ClassAttendanceScreen';
import {MarkStaffAttendanceScreen} from '../features/attendance/screens/MarkStaffAttendanceScreen';
import {StaffAttendanceRegisterScreen} from '../features/attendance/screens/StaffAttendanceRegisterScreen';
import {StaffListScreen} from '../features/staff/screens/StaffListScreen';
import {StaffFormScreen} from '../features/staff/screens/StaffFormScreen';
import {StaffDetailScreen} from '../features/staff/screens/StaffDetailScreen';
import {ExamsListScreen} from '../features/exams/screens/ExamsListScreen';
import {ExamFormScreen} from '../features/exams/screens/ExamFormScreen';
import {ExamClassesScreen} from '../features/exams/screens/ExamClassesScreen';
import {ExamReportScreen} from '../features/exams/screens/ExamReportScreen';
import {StudentMarksScreen} from '../features/exams/screens/StudentMarksScreen';
import {PaperFormScreen} from '../features/exams/screens/PaperFormScreen';
import {DateSheetBuilderScreen} from '../features/exams/screens/DateSheetBuilderScreen';
import {PaperMarksScreen} from '../features/exams/screens/PaperMarksScreen';
import {AcademicCalendarScreen} from '../features/calendar/screens/AcademicCalendarScreen';
import {CalendarImportScreen} from '../features/calendar/screens/CalendarImportScreen';
import {TeacherAvailabilityScreen} from '../features/teachers/screens/TeacherAvailabilityScreen';
import {TeacherFreeSlotsScreen} from '../features/teachers/screens/TeacherFreeSlotsScreen';
import {ReportsScreen} from '../features/reports/screens/ReportsScreen';
import {TransportScreen} from '../features/transport/screens/TransportScreen';
import {LibraryScreen} from '../features/library/screens/LibraryScreen';
import {InventoryScreen} from '../features/inventory/screens/InventoryScreen';
import {EventsScreen} from '../features/events/screens/EventsScreen';
import {EventFormScreen} from '../features/events/screens/EventFormScreen';
import {SettingsScreen} from '../features/settings/screens/SettingsScreen';
import {ClassesManageScreen} from '../features/classes/screens/ClassesManageScreen';
import {SubjectsManageScreen} from '../features/subjects/screens/SubjectsManageScreen';
import {AdminTimetableScreen} from '../features/timetable/screens/AdminTimetableScreen';
import {PeriodFormScreen} from '../features/timetable/screens/PeriodFormScreen';
import {TeacherScheduleScreen} from '../features/timetable/screens/TeacherScheduleScreen';
import {StudentsTabScreen} from '../features/admin/screens/StudentsTabScreen';
import {TeachersTabScreen} from '../features/admin/screens/TeachersTabScreen';
import {MoreScreen} from '../features/admin/screens/MoreScreen';
import {AdminProfileScreen} from '../features/admin/screens/AdminProfileScreen';
import {ChangePasswordScreen} from '../features/auth/screens/ChangePasswordScreen';
import {SubscriptionPlansScreen} from '../features/subscription/screens/SubscriptionPlansScreen';
import {PlanDetailScreen} from '../features/subscription/screens/PlanDetailScreen';
import {MySubscriptionsScreen} from '../features/subscription/screens/MySubscriptionsScreen';
import {AnnouncementsScreen} from '../features/communication/screens/AnnouncementsScreen';
import {AnnouncementFormScreen} from '../features/communication/screens/AnnouncementFormScreen';
import {NotificationsScreen} from '../features/communication/screens/NotificationsScreen';
import {AdminLeaveScreen} from '../features/leave/screens/AdminLeaveScreen';
import {RecoveryRequestsScreen} from '../features/recovery/screens/RecoveryRequestsScreen';
import {SyllabusDashboardScreen} from '../features/syllabus/screens/SyllabusDashboardScreen';
import {AdminSubjectsScreen} from '../features/syllabus/screens/AdminSubjectsScreen';
import {AdminChaptersScreen} from '../features/syllabus/screens/AdminChaptersScreen';
import {AdminPlanListScreen} from '../features/syllabus/screens/AdminPlanListScreen';
import {CreatePlanScreen} from '../features/syllabus/screens/CreatePlanScreen';
import {AdminPlanDetailScreen} from '../features/syllabus/screens/AdminPlanDetailScreen';
import {ClassProgressScreen} from '../features/syllabus/screens/ClassProgressScreen';
import {TeacherProgressScreen} from '../features/syllabus/screens/TeacherProgressScreen';
import {DelayedChaptersScreen} from '../features/syllabus/screens/DelayedChaptersScreen';
import {ApprovalQueueScreen} from '../features/syllabus/screens/ApprovalQueueScreen';
import {AdminParentQueriesScreen} from '../features/admin/screens/AdminParentQueriesScreen';
import {AdminQueryDetailScreen} from '../features/admin/screens/AdminQueryDetailScreen';
import {AdminExamPapersScreen} from '../features/exams/screens/AdminExamPapersScreen';
import {AdminExamPaperDetailScreen} from '../features/exams/screens/AdminExamPaperDetailScreen';
import {AdminExamPaperFormScreen} from '../features/exams/screens/AdminExamPaperFormScreen';
import {AdminQuestionFormScreen} from '../features/exams/screens/AdminQuestionFormScreen';

const Tab = createBottomTabNavigator<AdminTabParamList>();
const Stack = createNativeStackNavigator<AdminStackParamList>();

const TAB_ICON: Record<keyof AdminTabParamList, string> = {
  Dashboard: 'dashboard',
  Students: 'students',
  Teachers: 'teacher',
  More: 'settings',
};

const TAB_SVG: Record<keyof AdminTabParamList, (size: number) => React.ReactNode> = {
  Dashboard: s => <DashboardIcon size={s} />,
  Students: s => <StudentIcon size={s} />,
  Teachers: s => <TeacherIcon size={s} />,
  More: s => <SettingsIcon size={s} />,
};

function AdminTabs(): React.JSX.Element {
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<AdminStackParamList>>();
  const {data: unreadCount} = useUnreadNotificationsCount();
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        header: () => {
          const actions: import('../shared/components/CustomHeader').HeaderAction[] = [];
          if (route.name === ScreenNames.Dashboard) {
            actions.push({
              icon: 'notification',
              onPress: () => navigation.navigate(ScreenNames.Notifications),
              badgeCount: unreadCount ?? 0,
            });
          }
          return <TabHeader title={route.name} icon={TAB_SVG[route.name](24)} actions={actions} />;
        },
        tabBarActiveTintColor: theme.colors.tabActive,
        tabBarInactiveTintColor: theme.colors.tabInactive,
        tabBarStyle: floatingTabBarStyle(theme, insets),
        tabBarLabelStyle: {fontSize: 11 * theme.typography.scale},
        tabBarIcon: ({color}) => <Icon name={TAB_ICON[route.name]} size={24} color={color} />,
      })}>
      <Tab.Screen name={ScreenNames.Dashboard} component={AdminDashboardScreen} />
      <Tab.Screen name={ScreenNames.Students} component={StudentsTabScreen} />
      <Tab.Screen name={ScreenNames.Teachers} component={TeachersTabScreen} />
      <Tab.Screen name={ScreenNames.More} component={MoreScreen} />
    </Tab.Navigator>
  );
}

export function AdminNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name={ScreenNames.Tabs} component={AdminTabs} />
      <Stack.Screen name={ScreenNames.StudentsList} component={StudentsListScreen} />
      <Stack.Screen name={ScreenNames.StudentDetail} component={StudentDetailScreen} />
      <Stack.Screen name={ScreenNames.StudentForm} component={StudentFormScreen} />
      <Stack.Screen name={ScreenNames.Fees}>{() => <PermissionGuard permission={P.FEES_COLLECT}><FeesListScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.TeacherForm}>{() => <PermissionGuard permission={P.TEACHERS_MANAGE}><TeacherFormScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.TeacherDetail} component={TeacherDetailScreen} />
      <Stack.Screen name={ScreenNames.TeacherEdit}>{(props: any) => <PermissionGuard permission={P.TEACHERS_MANAGE}><TeacherEditScreen {...props} /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.Attendance}>{() => <PermissionGuard permission={P.ATTENDANCE_VIEW}><AttendanceReportScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.ClassAttendance} component={ClassAttendanceScreen} />
      <Stack.Screen name={ScreenNames.Exams}>{() => <PermissionGuard permission={P.EXAMS_MANAGE}><ExamsListScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.ExamForm} component={ExamFormScreen} />
      <Stack.Screen name={ScreenNames.ExamClasses} component={ExamClassesScreen} />
      <Stack.Screen name={ScreenNames.ExamReport} component={ExamReportScreen} />
      <Stack.Screen name={ScreenNames.StudentMarks} component={StudentMarksScreen} />
      <Stack.Screen name={ScreenNames.PaperForm} component={PaperFormScreen} />
      <Stack.Screen name={ScreenNames.DateSheetBuilder} component={DateSheetBuilderScreen} />
      <Stack.Screen name={ScreenNames.PaperMarks} component={PaperMarksScreen} />
      <Stack.Screen name={ScreenNames.AcademicCalendar} component={AcademicCalendarScreen} />
      <Stack.Screen name={ScreenNames.CalendarImport} component={CalendarImportScreen} />
      <Stack.Screen name={ScreenNames.TeacherAvailability} component={TeacherAvailabilityScreen} />
      <Stack.Screen name={ScreenNames.TeacherFreeSlots} component={TeacherFreeSlotsScreen} />
      <Stack.Screen name={ScreenNames.Announcements} component={AnnouncementsScreen} />
      <Stack.Screen name={ScreenNames.AnnouncementForm} component={AnnouncementFormScreen} />
      <Stack.Screen name={ScreenNames.Events} component={EventsScreen} />
      <Stack.Screen name={ScreenNames.EventForm} component={EventFormScreen} />
      <Stack.Screen name={ScreenNames.Transport} component={TransportScreen} />
      <Stack.Screen name={ScreenNames.Library} component={LibraryScreen} />
      <Stack.Screen name={ScreenNames.Inventory} component={InventoryScreen} />
      <Stack.Screen name={ScreenNames.Reports} component={ReportsScreen} />
      <Stack.Screen name={ScreenNames.Settings}>{() => <PermissionGuard permission={P.SCHOOL_SETTINGS}><SettingsScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.Notifications} component={NotificationsScreen} />
      <Stack.Screen name={ScreenNames.FeeReceipt} component={FeeReceiptScreen} />
      <Stack.Screen name={ScreenNames.FeesStudentsList} component={FeesStudentsListScreen} />
      <Stack.Screen name={ScreenNames.Profile} component={AdminProfileScreen} />
      <Stack.Screen name={ScreenNames.ChangePassword} component={ChangePasswordScreen} />
      <Stack.Screen name={ScreenNames.SubscriptionPlans} component={SubscriptionPlansScreen} />
      <Stack.Screen name={ScreenNames.PlanDetail} component={PlanDetailScreen} />
      <Stack.Screen name={ScreenNames.MySubscriptions} component={MySubscriptionsScreen} />
      <Stack.Screen name={ScreenNames.ClassesManage} component={ClassesManageScreen} />
      <Stack.Screen name={ScreenNames.SubjectsManage} component={SubjectsManageScreen} />
      <Stack.Screen name={ScreenNames.ClassSchedule} component={AdminTimetableScreen} />
      <Stack.Screen name={ScreenNames.PeriodForm} component={PeriodFormScreen} />
      <Stack.Screen name={ScreenNames.TeacherSchedule} component={TeacherScheduleScreen} />
      <Stack.Screen name={ScreenNames.Leave}>{() => <PermissionGuard permission={P.LEAVE_APPROVE}><AdminLeaveScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.MarkStaffAttendance} component={MarkStaffAttendanceScreen} />
      <Stack.Screen name={ScreenNames.StaffAttendanceRegister} component={StaffAttendanceRegisterScreen} />
      <Stack.Screen name={ScreenNames.Staff} component={StaffListScreen} />
      <Stack.Screen name={ScreenNames.StaffForm} component={StaffFormScreen} />
      <Stack.Screen name={ScreenNames.StaffDetail} component={StaffDetailScreen} />
      <Stack.Screen name={ScreenNames.RecoveryRequests}>{() => <PermissionGuard permission={P.RECOVERY_APPROVE}><RecoveryRequestsScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.SyllabusDashboard}>{() => <PermissionGuard permission={P.SYLLABUS_DASHBOARD_VIEW}><SyllabusDashboardScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminSubjects}>{() => <PermissionGuard permission={P.SYLLABUS_CHAPTER_MANAGE}><AdminSubjectsScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminChapters}>{() => <PermissionGuard permission={P.SYLLABUS_CHAPTER_MANAGE}><AdminChaptersScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminPlanList}>{() => <PermissionGuard permission={P.SYLLABUS_PLAN_VIEW}><AdminPlanListScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.CreatePlan}>{() => <PermissionGuard permission={P.SYLLABUS_MANAGE}><CreatePlanScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminPlanDetail}>{() => <PermissionGuard permission={P.SYLLABUS_PLAN_VIEW}><AdminPlanDetailScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.ClassProgress}>{() => <PermissionGuard permission={P.SYLLABUS_CLASS_PROGRESS_VIEW}><ClassProgressScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.TeacherProgressReport}>{() => <PermissionGuard permission={P.SYLLABUS_TEACHER_PROGRESS_VIEW}><TeacherProgressScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.DelayedChapters}>{() => <PermissionGuard permission={P.SYLLABUS_DELAYED_VIEW}><DelayedChaptersScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.ApprovalQueue}>{() => <PermissionGuard permission={P.SYLLABUS_MANAGE}><ApprovalQueueScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminExamPapers}>{() => <PermissionGuard permission={P.EXAM_PAPERS_MANAGE}><AdminExamPapersScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminExamPaperDetail}>{() => <PermissionGuard permission={P.EXAM_PAPERS_MANAGE}><AdminExamPaperDetailScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminExamPaperForm}>{() => <PermissionGuard permission={P.EXAM_PAPERS_MANAGE}><AdminExamPaperFormScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminQuestionForm}>{() => <PermissionGuard permission={P.EXAM_PAPERS_MANAGE}><AdminQuestionFormScreen /></PermissionGuard>}</Stack.Screen>
      <Stack.Screen name={ScreenNames.AdminParentQueries} component={AdminParentQueriesScreen} />
      <Stack.Screen name={ScreenNames.AdminQueryDetail} component={AdminQueryDetailScreen} />
    </Stack.Navigator>
  );
}
