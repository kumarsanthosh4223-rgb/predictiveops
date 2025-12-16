import type { TCodeDefinition } from './types';

export const SAP_TCODES: Record<string, TCodeDefinition> = {
    'VA01': { code: 'VA01', module: 'Sales & Distribution', priority: 'High', description: 'Create Sales Order' },
    'VA02': { code: 'VA02', module: 'Sales & Distribution', priority: 'Medium', description: 'Change Sales Order' },
    'VA03': { code: 'VA03', module: 'Sales & Distribution', priority: 'Low', description: 'Display Sales Order' },
    'ME21N': { code: 'ME21N', module: 'Materials Management', priority: 'Critical', description: 'Create Purchase Order' },
    'ME23N': { code: 'ME23N', module: 'Materials Management', priority: 'Low', description: 'Display Purchase Order' },
    'FI01': { code: 'FI01', module: 'Financial Accounting', priority: 'High', description: 'Create Bank' },
    'PA30': { code: 'PA30', module: 'Human Capital', priority: 'Medium', description: 'Maintain HR Master Data' },
    'CO01': { code: 'CO01', module: 'Production Planning', priority: 'High', description: 'Create Production Order' },
    'FB50': { code: 'FB50', module: 'Financial Accounting', priority: 'Medium', description: 'Enter G/L Account Document' },
    'MM01': { code: 'MM01', module: 'Materials Management', priority: 'Medium', description: 'Create Material' },
};

export const MODULE_COLORS: Record<string, string> = {
    'Sales & Distribution': '#0A6ED1',
    'Materials Management': '#F0AB00',
    'Financial Accounting': '#008FD3',
    'Human Capital': '#E37400',
    'Production Planning': '#9B2C98',
    'General': '#595959',
};
