import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  schema: 'src/server/graphql/schema.ts',
  generates: {
    'src/server/graphql/resolver-types.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        contextType: './context#GraphQLContext',
        enumsAsTypes: true,
        useTypeImports: true,
        // Resolvers receive the domain types, not the GraphQL output types.
        mappers: {
          User: '@/domain/types#User as UserModel',
          Department: '@/domain/types#Department as DepartmentModel',
          LineItem: '@/domain/types#LineItem as LineItemModel',
          ActivityEvent: '@/domain/types#ActivityEvent as ActivityEventModel',
          PurchaseRequest: '@/domain/types#PurchaseRequest as PurchaseRequestModel',
          Dashboard: '@/domain/dashboard#Dashboard as DashboardModel',
          RecentActivity: '@/domain/dashboard#RecentActivity as RecentActivityModel',
          DepartmentSpending:
            '@/domain/spending#DepartmentSpending as DepartmentSpendingModel',
          ApprovalStep: '@/domain/approval#ApprovalStep as ApprovalStepModel',
          ApprovalProgressStep:
            '@/domain/approval-progress#ApprovalProgressStep as ApprovalProgressStepModel',
        },
      },
    },
    // Typed queries for the browser.
    'src/graphql/generated/': {
      preset: 'client',
      documents: ['src/features/**/*.{ts,tsx}', 'src/components/**/*.{ts,tsx}'],
      presetConfig: { fragmentMasking: false },
      config: { enumsAsTypes: true, useTypeImports: true },
    },
  },
}

export default config
