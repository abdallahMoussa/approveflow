import type { GraphQLResolveInfo } from 'graphql';
import type { User as UserModel, Department as DepartmentModel, LineItem as LineItemModel, ActivityEvent as ActivityEventModel, PurchaseRequest as PurchaseRequestModel } from '@/domain/types';
import type { Dashboard as DashboardModel, RecentActivity as RecentActivityModel } from '@/domain/dashboard';
import type { DepartmentSpending as DepartmentSpendingModel } from '@/domain/spending';
import type { ApprovalStep as ApprovalStepModel } from '@/domain/approval';
import type { ApprovalProgressStep as ApprovalProgressStepModel } from '@/domain/approval-progress';
import type { GraphQLContext } from './context';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type ActivityEvent = {
  __typename?: 'ActivityEvent';
  actor: User;
  /** ISO 8601 time in UTC. */
  at: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  /** The reason or the comment. */
  note?: Maybe<Scalars['String']['output']>;
  type: ActivityType;
};

export type ActivityType =
  | 'approved'
  | 'cancelled'
  | 'changes_requested'
  | 'commented'
  | 'created'
  | 'edited'
  | 'rejected'
  | 'submitted';

/** A step of an existing request, with its state. */
export type ApprovalProgressStep = {
  __typename?: 'ApprovalProgressStep';
  approver: User;
  reason: ApproverReason;
  stage: ApprovalStage;
  state: StepState;
};

export type ApprovalStage =
  | 'admin'
  | 'manager';

/** A step before the request is submitted. */
export type ApprovalStep = {
  __typename?: 'ApprovalStep';
  approver: User;
  reason: ApproverReason;
  stage: ApprovalStage;
};

export type ApproverReason =
  | 'above_limit'
  | 'backup_for_manager'
  | 'manager'
  | 'no_manager'
  | 'no_manager_available';

/** A summary of the requests that the current user may see. */
export type Dashboard = {
  __typename?: 'Dashboard';
  approvedThisMonthCents: Scalars['Float']['output'];
  averageApprovalHours?: Maybe<Scalars['Float']['output']>;
  changesRequestedCount: Scalars['Int']['output'];
  draftCount: Scalars['Int']['output'];
  pendingCount: Scalars['Int']['output'];
  recentActivity: Array<RecentActivity>;
  /** The last 12 months, including months without spending. */
  spendingByMonth: Array<MonthlySpending>;
  /** The oldest first, up to five. */
  waitingForMe: Array<PurchaseRequest>;
  waitingForMeCount: Scalars['Int']['output'];
};

export type Department = {
  __typename?: 'Department';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type DepartmentSpending = {
  __typename?: 'DepartmentSpending';
  count: Scalars['Int']['output'];
  department: Department;
  totalCents: Scalars['Float']['output'];
};

export type LineItem = {
  __typename?: 'LineItem';
  name: Scalars['String']['output'];
  quantity: Scalars['Int']['output'];
  totalCents: Scalars['Int']['output'];
  unitPriceCents: Scalars['Int']['output'];
};

export type LineItemInput = {
  name: Scalars['String']['input'];
  quantity: Scalars['Int']['input'];
  unitPriceCents: Scalars['Int']['input'];
};

export type MonthlySpending = {
  __typename?: 'MonthlySpending';
  count: Scalars['Int']['output'];
  /** YYYY-MM. */
  month: Scalars['String']['output'];
  /** Sums are Float, because they can be larger than a 32-bit integer. */
  totalCents: Scalars['Float']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  addComment: PurchaseRequest;
  approveRequest: PurchaseRequest;
  cancelRequest: PurchaseRequest;
  rejectRequest: PurchaseRequest;
  requestChanges: PurchaseRequest;
  /** Removes every change of this visitor. */
  resetDemoData: Scalars['Boolean']['output'];
  /** Creates a draft, or updates the request with this id. */
  saveRequest: PurchaseRequest;
  submitRequest: PurchaseRequest;
};


export type MutationAddCommentArgs = {
  body: Scalars['String']['input'];
  id: Scalars['ID']['input'];
};


export type MutationApproveRequestArgs = {
  id: Scalars['ID']['input'];
};


export type MutationCancelRequestArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRejectRequestArgs = {
  id: Scalars['ID']['input'];
  reason: Scalars['String']['input'];
};


export type MutationRequestChangesArgs = {
  id: Scalars['ID']['input'];
  reason: Scalars['String']['input'];
};


export type MutationSaveRequestArgs = {
  id?: InputMaybe<Scalars['ID']['input']>;
  input: RequestInput;
};


export type MutationSubmitRequestArgs = {
  id: Scalars['ID']['input'];
};

export type PurchaseRequest = {
  __typename?: 'PurchaseRequest';
  /** Oldest first. Comments are included. */
  activity: Array<ActivityEvent>;
  /** What the current user may do with this request now. */
  allowedActions: Array<RequestAction>;
  approvalProgress: Array<ApprovalProgressStep>;
  attachmentName?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  currentApprover?: Maybe<User>;
  department: Department;
  id: Scalars['ID']['output'];
  items: Array<LineItem>;
  /** Calendar date, YYYY-MM-DD. */
  neededBy?: Maybe<Scalars['String']['output']>;
  reason: Scalars['String']['output'];
  requester: User;
  status: RequestStatus;
  submittedAt?: Maybe<Scalars['String']['output']>;
  supplier: Scalars['String']['output'];
  title: Scalars['String']['output'];
  totalCents: Scalars['Int']['output'];
};

export type Query = {
  __typename?: 'Query';
  /** Who would approve a new request of the current user with this total. */
  approvalPreview: Array<ApprovalStep>;
  dashboard: Dashboard;
  departments: Array<Department>;
  me: User;
  /** Null when the request does not exist or the current user may not see it. */
  request?: Maybe<PurchaseRequest>;
  /** Only the requests that the current user may see. */
  requests: RequestPage;
  spendingReport: SpendingReport;
};


export type QueryApprovalPreviewArgs = {
  totalCents: Scalars['Int']['input'];
};


export type QueryRequestArgs = {
  id: Scalars['ID']['input'];
};


export type QueryRequestsArgs = {
  filter?: InputMaybe<RequestFilter>;
  page?: InputMaybe<Scalars['Int']['input']>;
  pageSize?: InputMaybe<Scalars['Int']['input']>;
  sort?: InputMaybe<RequestSort>;
};


export type QuerySpendingReportArgs = {
  period?: InputMaybe<ReportPeriod>;
};

export type RecentActivity = {
  __typename?: 'RecentActivity';
  event: ActivityEvent;
  request: PurchaseRequest;
};

/** Calendar dates of the final approval, YYYY-MM-DD. Both ends are included. */
export type ReportPeriod = {
  from?: InputMaybe<Scalars['String']['input']>;
  to?: InputMaybe<Scalars['String']['input']>;
};

export type RequestAction =
  | 'approve'
  | 'cancel'
  | 'comment'
  | 'edit'
  | 'reject'
  | 'request_changes'
  | 'submit';

export type RequestFilter = {
  /** Calendar date, YYYY-MM-DD, included. */
  createdFrom?: InputMaybe<Scalars['String']['input']>;
  /** Calendar date, YYYY-MM-DD, included. */
  createdTo?: InputMaybe<Scalars['String']['input']>;
  departmentId?: InputMaybe<Scalars['ID']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  statuses?: InputMaybe<Array<RequestStatus>>;
};

export type RequestInput = {
  attachmentName?: InputMaybe<Scalars['String']['input']>;
  departmentId: Scalars['ID']['input'];
  items: Array<LineItemInput>;
  neededBy?: InputMaybe<Scalars['String']['input']>;
  reason: Scalars['String']['input'];
  supplier: Scalars['String']['input'];
  title: Scalars['String']['input'];
};

export type RequestPage = {
  __typename?: 'RequestPage';
  items: Array<PurchaseRequest>;
  page: Scalars['Int']['output'];
  pageCount: Scalars['Int']['output'];
  totalCount: Scalars['Int']['output'];
};

export type RequestSort = {
  direction: SortDirection;
  field: RequestSortField;
};

export type RequestSortField =
  | 'created_at'
  | 'needed_by'
  | 'title'
  | 'total';

export type RequestStatus =
  | 'approved'
  | 'cancelled'
  | 'changes_requested'
  | 'draft'
  | 'pending_admin'
  | 'pending_manager'
  | 'rejected';

export type Role =
  | 'admin'
  | 'employee'
  | 'manager';

export type SortDirection =
  | 'asc'
  | 'desc';

/** Approved requests of all departments. Admins only. */
export type SpendingReport = {
  __typename?: 'SpendingReport';
  averageApprovalHours?: Maybe<Scalars['Float']['output']>;
  byDepartment: Array<DepartmentSpending>;
  byMonth: Array<MonthlySpending>;
  count: Scalars['Int']['output'];
  totalCents: Scalars['Float']['output'];
};

export type StepState =
  | 'approved'
  | 'changes_requested'
  | 'current'
  | 'not_reached'
  | 'rejected';

export type User = {
  __typename?: 'User';
  department: Department;
  id: Scalars['ID']['output'];
  isAway: Scalars['Boolean']['output'];
  jobTitle: Scalars['String']['output'];
  name: Scalars['String']['output'];
  role: Role;
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  ActivityEvent: ResolverTypeWrapper<ActivityEventModel>;
  ActivityType: ActivityType;
  ApprovalProgressStep: ResolverTypeWrapper<ApprovalProgressStepModel>;
  ApprovalStage: ApprovalStage;
  ApprovalStep: ResolverTypeWrapper<ApprovalStepModel>;
  ApproverReason: ApproverReason;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  Dashboard: ResolverTypeWrapper<DashboardModel>;
  Department: ResolverTypeWrapper<DepartmentModel>;
  DepartmentSpending: ResolverTypeWrapper<DepartmentSpendingModel>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  LineItem: ResolverTypeWrapper<LineItemModel>;
  LineItemInput: LineItemInput;
  MonthlySpending: ResolverTypeWrapper<MonthlySpending>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  PurchaseRequest: ResolverTypeWrapper<PurchaseRequestModel>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  RecentActivity: ResolverTypeWrapper<RecentActivityModel>;
  ReportPeriod: ReportPeriod;
  RequestAction: RequestAction;
  RequestFilter: RequestFilter;
  RequestInput: RequestInput;
  RequestPage: ResolverTypeWrapper<Omit<RequestPage, 'items'> & { items: Array<ResolversTypes['PurchaseRequest']> }>;
  RequestSort: RequestSort;
  RequestSortField: RequestSortField;
  RequestStatus: RequestStatus;
  Role: Role;
  SortDirection: SortDirection;
  SpendingReport: ResolverTypeWrapper<Omit<SpendingReport, 'byDepartment'> & { byDepartment: Array<ResolversTypes['DepartmentSpending']> }>;
  StepState: StepState;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  User: ResolverTypeWrapper<UserModel>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  ActivityEvent: ActivityEventModel;
  ApprovalProgressStep: ApprovalProgressStepModel;
  ApprovalStep: ApprovalStepModel;
  Boolean: Scalars['Boolean']['output'];
  Dashboard: DashboardModel;
  Department: DepartmentModel;
  DepartmentSpending: DepartmentSpendingModel;
  Float: Scalars['Float']['output'];
  ID: Scalars['ID']['output'];
  Int: Scalars['Int']['output'];
  LineItem: LineItemModel;
  LineItemInput: LineItemInput;
  MonthlySpending: MonthlySpending;
  Mutation: Record<PropertyKey, never>;
  PurchaseRequest: PurchaseRequestModel;
  Query: Record<PropertyKey, never>;
  RecentActivity: RecentActivityModel;
  ReportPeriod: ReportPeriod;
  RequestFilter: RequestFilter;
  RequestInput: RequestInput;
  RequestPage: Omit<RequestPage, 'items'> & { items: Array<ResolversParentTypes['PurchaseRequest']> };
  RequestSort: RequestSort;
  SpendingReport: Omit<SpendingReport, 'byDepartment'> & { byDepartment: Array<ResolversParentTypes['DepartmentSpending']> };
  String: Scalars['String']['output'];
  User: UserModel;
};

export type ActivityEventResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ActivityEvent'] = ResolversParentTypes['ActivityEvent']> = {
  actor?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  at?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  note?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes['ActivityType'], ParentType, ContextType>;
};

export type ApprovalProgressStepResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ApprovalProgressStep'] = ResolversParentTypes['ApprovalProgressStep']> = {
  approver?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  reason?: Resolver<ResolversTypes['ApproverReason'], ParentType, ContextType>;
  stage?: Resolver<ResolversTypes['ApprovalStage'], ParentType, ContextType>;
  state?: Resolver<ResolversTypes['StepState'], ParentType, ContextType>;
};

export type ApprovalStepResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['ApprovalStep'] = ResolversParentTypes['ApprovalStep']> = {
  approver?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  reason?: Resolver<ResolversTypes['ApproverReason'], ParentType, ContextType>;
  stage?: Resolver<ResolversTypes['ApprovalStage'], ParentType, ContextType>;
};

export type DashboardResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Dashboard'] = ResolversParentTypes['Dashboard']> = {
  approvedThisMonthCents?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  averageApprovalHours?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  changesRequestedCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  draftCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  pendingCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  recentActivity?: Resolver<Array<ResolversTypes['RecentActivity']>, ParentType, ContextType>;
  spendingByMonth?: Resolver<Array<ResolversTypes['MonthlySpending']>, ParentType, ContextType>;
  waitingForMe?: Resolver<Array<ResolversTypes['PurchaseRequest']>, ParentType, ContextType>;
  waitingForMeCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type DepartmentResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Department'] = ResolversParentTypes['Department']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type DepartmentSpendingResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['DepartmentSpending'] = ResolversParentTypes['DepartmentSpending']> = {
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  department?: Resolver<ResolversTypes['Department'], ParentType, ContextType>;
  totalCents?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type LineItemResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['LineItem'] = ResolversParentTypes['LineItem']> = {
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalCents?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  unitPriceCents?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type MonthlySpendingResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['MonthlySpending'] = ResolversParentTypes['MonthlySpending']> = {
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  month?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalCents?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type MutationResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addComment?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationAddCommentArgs, 'body' | 'id'>>;
  approveRequest?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationApproveRequestArgs, 'id'>>;
  cancelRequest?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationCancelRequestArgs, 'id'>>;
  rejectRequest?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationRejectRequestArgs, 'id' | 'reason'>>;
  requestChanges?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationRequestChangesArgs, 'id' | 'reason'>>;
  resetDemoData?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  saveRequest?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationSaveRequestArgs, 'input'>>;
  submitRequest?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType, RequireFields<MutationSubmitRequestArgs, 'id'>>;
};

export type PurchaseRequestResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['PurchaseRequest'] = ResolversParentTypes['PurchaseRequest']> = {
  activity?: Resolver<Array<ResolversTypes['ActivityEvent']>, ParentType, ContextType>;
  allowedActions?: Resolver<Array<ResolversTypes['RequestAction']>, ParentType, ContextType>;
  approvalProgress?: Resolver<Array<ResolversTypes['ApprovalProgressStep']>, ParentType, ContextType>;
  attachmentName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  currentApprover?: Resolver<Maybe<ResolversTypes['User']>, ParentType, ContextType>;
  department?: Resolver<ResolversTypes['Department'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  items?: Resolver<Array<ResolversTypes['LineItem']>, ParentType, ContextType>;
  neededBy?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  reason?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  requester?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['RequestStatus'], ParentType, ContextType>;
  submittedAt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  supplier?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalCents?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type QueryResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  approvalPreview?: Resolver<Array<ResolversTypes['ApprovalStep']>, ParentType, ContextType, RequireFields<QueryApprovalPreviewArgs, 'totalCents'>>;
  dashboard?: Resolver<ResolversTypes['Dashboard'], ParentType, ContextType>;
  departments?: Resolver<Array<ResolversTypes['Department']>, ParentType, ContextType>;
  me?: Resolver<ResolversTypes['User'], ParentType, ContextType>;
  request?: Resolver<Maybe<ResolversTypes['PurchaseRequest']>, ParentType, ContextType, RequireFields<QueryRequestArgs, 'id'>>;
  requests?: Resolver<ResolversTypes['RequestPage'], ParentType, ContextType, RequireFields<QueryRequestsArgs, 'page' | 'pageSize'>>;
  spendingReport?: Resolver<ResolversTypes['SpendingReport'], ParentType, ContextType, Partial<QuerySpendingReportArgs>>;
};

export type RecentActivityResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RecentActivity'] = ResolversParentTypes['RecentActivity']> = {
  event?: Resolver<ResolversTypes['ActivityEvent'], ParentType, ContextType>;
  request?: Resolver<ResolversTypes['PurchaseRequest'], ParentType, ContextType>;
};

export type RequestPageResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['RequestPage'] = ResolversParentTypes['RequestPage']> = {
  items?: Resolver<Array<ResolversTypes['PurchaseRequest']>, ParentType, ContextType>;
  page?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  pageCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalCount?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type SpendingReportResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['SpendingReport'] = ResolversParentTypes['SpendingReport']> = {
  averageApprovalHours?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  byDepartment?: Resolver<Array<ResolversTypes['DepartmentSpending']>, ParentType, ContextType>;
  byMonth?: Resolver<Array<ResolversTypes['MonthlySpending']>, ParentType, ContextType>;
  count?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalCents?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
};

export type UserResolvers<ContextType = GraphQLContext, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  department?: Resolver<ResolversTypes['Department'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isAway?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  jobTitle?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  role?: Resolver<ResolversTypes['Role'], ParentType, ContextType>;
};

export type Resolvers<ContextType = GraphQLContext> = {
  ActivityEvent?: ActivityEventResolvers<ContextType>;
  ApprovalProgressStep?: ApprovalProgressStepResolvers<ContextType>;
  ApprovalStep?: ApprovalStepResolvers<ContextType>;
  Dashboard?: DashboardResolvers<ContextType>;
  Department?: DepartmentResolvers<ContextType>;
  DepartmentSpending?: DepartmentSpendingResolvers<ContextType>;
  LineItem?: LineItemResolvers<ContextType>;
  MonthlySpending?: MonthlySpendingResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  PurchaseRequest?: PurchaseRequestResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  RecentActivity?: RecentActivityResolvers<ContextType>;
  RequestPage?: RequestPageResolvers<ContextType>;
  SpendingReport?: SpendingReportResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
};

