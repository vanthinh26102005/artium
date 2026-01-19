import React from 'react';
import { SUPPORT_SERVICES } from '../constants/pricingData';
import { Check } from 'lucide-react';

export const PricingSupportServices: React.FC = () => {
  return (
    <div className="py-16 bg-slate-50 rounded-3xl mt-16 px-6 lg:px-12">
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h2 className="text-2xl font-bold text-slate-900">Setup & support services</h2>
        <p className="mt-4 text-slate-600">
          Need a hand getting started? We offer a range of services to help you get the most out of Artium.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {SUPPORT_SERVICES.map((service, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-2">{service.name}</h3>
            <p className="text-blue-600 font-medium mb-4">{service.price}</p>
            {service.includedIn.length > 0 && (
              <div className="flex items-center text-xs text-slate-500 bg-slate-50 p-2 rounded">
                <Check className="h-3 w-3 mr-1.5 text-green-600" />
                Included in {service.includedIn.join(' & ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
