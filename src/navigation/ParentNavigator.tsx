/** Parent role navigator: tabs (Dashboard/Attendance/Homework/Profile) + stack. */
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTheme} from '../core/theme';
import {Icon} from '../shared/components';
import type {ParentStackParamList, ParentTabParamList} from './types';
import {ScreenNames} from './ScreenNames';
import {floatingTabBarStyle} from './floatingTabBar';
import {TabHeader} from './TabHeader';
import {DashboardIcon, AttendanceIcon, HomeworkIcon, ProfileIcon} from '../assets/svg/svgIcons';
import {useUnreadNotificationsCount} from '../features/communication/notifications.service';

import {ParentDashboardScreen} from '../features/dashboard/screens/ParentDashboardScreen';
import {ParentAttendanceScreen} from '../features/attendance/screens/ParentAttendanceScreen';
import {ParentFeesScreen} from '../features/fees/screens/ParentFeesScreen';
import {ParentProfileScreen} from '../features/parent/screens/ParentProfileScreen';
import {ChildProfileScreen} from '../features/parent/screens/ChildProfileScreen';
import {ChildTimetableScreen} from '../features/parent/screens/ChildTimetableScreen';
import {ResultsScreen} from '../features/exams/screens/ResultsScreen';
import {ReportCardScreen} from '../features/exams/screens/ReportCardScreen';
import {ParentHomeworkScreen} from '../features/homework/screens/ParentHomeworkScreen';
import {TimetableScreen} from '../features/timetable/screens/TimetableScreen';
import {FeeReceiptScreen} from '../features/fees/screens/FeeReceiptScreen';
import {ParentLeaveScreen} from '../features/leave/screens/ParentLeaveScreen';
import {ParentApplyLeaveScreen} from '../features/leave/screens/ParentApplyLeaveScreen';
import {ChatScreen} from '../features/communication/screens/ChatScreen';
import {AnnouncementsScreen} from '../features/communication/screens/AnnouncementsScreen';
import {EventsScreen} from '../features/events/screens/EventsScreen';
import {NotificationsScreen} from '../features/communication/screens/NotificationsScreen';
import {ChangePasswordScreen} from '../features/auth/screens/ChangePasswordScreen';
import {SubscriptionPlansScreen} from '../features/subscription/screens/SubscriptionPlansScreen';
import {PlanDetailScreen} from '../features/subscription/screens/PlanDetailScreen';
import {MySubscriptionsScreen} from '../features/subscription/screens/MySubscriptionsScreen';
import {SchoolCalendarScreen} from '../features/calendar/screens/SchoolCalendarScreen';
import {PermissionGuard} from '../features/auth/PermissionGuard';
import {P} from '../core/config/permissions';
import {ParentSyllabusOverviewScreen} from '../features/syllabus/screens/ParentSyllabusOverviewScreen';
import {ParentSubjectProgressScreen} from '../features/syllabus/screens/ParentSubjectProgressScreen';
import {ParentChapterDetailScreen} from '../features/syllabus/screens/ParentChapterDetailScreen';
import {ParentOverallProgressScreen} from '../features/syllabus/screens/ParentOverallProgressScreen';
import {AdmitCardScreen} from '../features/exams/screens/AdmitCardScreen';
import {ParentExamPapersScreen} from '../features/exams/screens/ParentExamPapersScreen';
import {ParentExamPaperDetailScreen} from '../features/exams/screens/ParentExamPaperDetailScreen';
import {ParentQueriesScreen} from '../features/parent/screens/ParentQueriesScreen';
import {QueryDetailScreen} from '../features/parent/screens/QueryDetailScreen';
import {SubmitQueryScreen} from '../features/parent/screens/SubmitQueryScreen';

const Tab = createBottomTabNavigator<ParentTabParamList>();
const Stack = createNativeStackNavigator<ParentStackParamList>();

const TAB_ICON: Record<keyof ParentTabParamList, string> = {
  Dashboard: 'dashboard',
  Attendance: 'attendance',
  Homework: 'homework',
  Profile: 'profile',
};

const TAB_SVG: Record<keyof ParentTabParamList, (size: number) => React.ReactNode> = {
  Dashboard: s => <DashboardIcon size={s} />,
  Attendance: s => <AttendanceIcon size={s} />,
  Homework: s => <HomeworkIcon size={s} />,
  Profile: s => <ProfileIcon size={s} />,
};

function ParentTabs(): React.JSX.Element {
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<ParentStackParamList>>();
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
        tabBarIcon: ({color}) => <Icon name={TAB_ICON[route.name]} size={22} color={color} />,
      })}>
      <Tab.Screen name={ScreenNames.Dashboard} component={ParentDashboardScreen} />
      <Tab.Screen name={ScreenNames.Attendance} component={ParentAttendanceScreen} />
      <Tab.Screen name={ScreenNames.Homework} component={ParentHomeworkScreen} />
      <Tab.Screen name={ScreenNames.Profile} component={ParentProfileScreen} />
    </Tab.Navigator>
  );
}

export function ParentNavigator(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name={ScreenNames.Tabs} component={ParentTabs} />
      <Stack.Screen name={ScreenNames.ChildProfile} component={ChildProfileScreen} />
      <Stack.Screen name={ScreenNames.ChildTimetable} component={ChildTimetableScreen} />
      <Stack.Screen name={ScreenNames.Results}>
        {() => <PermissionGuard permission={P.EXAMS_VIEW}><ResultsScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ReportCard}>
        {() => <PermissionGuard permission={P.EXAMS_VIEW}><ReportCardScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.AdmitCard}>
        {() => <PermissionGuard permission={P.EXAMS_VIEW}><AdmitCardScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.Fees}>
        {() => <PermissionGuard permission={P.FEES_MODULE}><ParentFeesScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.Timetable} component={TimetableScreen} />
      <Stack.Screen name={ScreenNames.Announcements} component={AnnouncementsScreen} />
      <Stack.Screen name={ScreenNames.Events} component={EventsScreen} />
      <Stack.Screen name={ScreenNames.Chat} component={ChatScreen} />
      <Stack.Screen name={ScreenNames.Leave}>
        {() => <PermissionGuard permission={P.LEAVE_VIEW}><ParentLeaveScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.LeaveApply}>
        {() => <PermissionGuard permission={P.LEAVE_VIEW}><ParentApplyLeaveScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.Notifications} component={NotificationsScreen} />
      <Stack.Screen name={ScreenNames.ChangePassword} component={ChangePasswordScreen} />
      <Stack.Screen name={ScreenNames.SubscriptionPlans} component={SubscriptionPlansScreen} />
      <Stack.Screen name={ScreenNames.PlanDetail} component={PlanDetailScreen} />
      <Stack.Screen name={ScreenNames.MySubscriptions} component={MySubscriptionsScreen} />
      <Stack.Screen name={ScreenNames.AcademicCalendar} component={SchoolCalendarScreen} />
      <Stack.Screen name={ScreenNames.FeeReceipt}>
        {() => <PermissionGuard permission={P.FEES_MODULE}><FeeReceiptScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentSyllabusOverview}>
        {() => <PermissionGuard permission={P.SYLLABUS_VIEW}><ParentSyllabusOverviewScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentSubjectProgress}>
        {() => <PermissionGuard permission={P.SYLLABUS_VIEW}><ParentSubjectProgressScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentChapterDetail}>
        {() => <PermissionGuard permission={P.SYLLABUS_VIEW}><ParentChapterDetailScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentOverallProgress}>
        {() => <PermissionGuard permission={P.SYLLABUS_VIEW}><ParentOverallProgressScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentExamPapers}>
        {() => <PermissionGuard permission={P.EXAMS_VIEW}><ParentExamPapersScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentExamPaperDetail}>
        {() => <PermissionGuard permission={P.EXAMS_VIEW}><ParentExamPaperDetailScreen /></PermissionGuard>}
      </Stack.Screen>
      <Stack.Screen name={ScreenNames.ParentQueries} component={ParentQueriesScreen} />
      <Stack.Screen name={ScreenNames.ParentQueryDetail} component={QueryDetailScreen} />
      <Stack.Screen name={ScreenNames.SubmitQuery} component={SubmitQueryScreen} />
    </Stack.Navigator>
  );
}
