import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@shared/components/ui/table';
import { Check, Minus } from 'lucide-react';
import { COMPARISON_FEATURES, PRICING_PLANS } from '../constants/pricingData';

export const PricingComparisonTable: React.FC = () => {
  const renderValue = (val: string | boolean | undefined) => {
    if (val === true) return <Check className="h-5 w-5 text-blue-600 mx-auto" />;
    if (val === false || val === undefined) return <Minus className="h-5 w-5 text-slate-300 mx-auto" />;
    return <span className="text-slate-900 font-medium">{val}</span>;
  };

  return (
    <div className="py-16 mt-16">
      <h2 className="text-2xl font-bold text-slate-900 text-center mb-12">Compare plans</h2>
      
      <div className="overflow-x-auto">
        <Table className="min-w-[800px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Features</TableHead>
              {PRICING_PLANS.map((plan) => (
                <TableHead key={plan.id} className="text-center text-slate-900 font-semibold text-base">
                  {plan.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {COMPARISON_FEATURES.map((section, idx) => (
              <React.Fragment key={idx}>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableCell colSpan={PRICING_PLANS.length + 1} className="font-semibold text-slate-900 py-3">
                    {section.category}
                  </TableCell>
                </TableRow>
                {section.items.map((item: any, itemIdx) => (
                  <TableRow key={itemIdx}>
                    <TableCell className="font-medium text-slate-600">{item.name}</TableCell>
                    <TableCell className="text-center">{renderValue(item.basic)}</TableCell>
                    <TableCell className="text-center">{renderValue(item.pro)}</TableCell>
                    <TableCell className="text-center">{renderValue(item.growth)}</TableCell>
                    <TableCell className="text-center">{renderValue(item.premier)}</TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
