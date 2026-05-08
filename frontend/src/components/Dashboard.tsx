import React, { useEffect, useMemo, useState } from 'react';
import { RevenueSummary } from './RevenueSummary';

const PROPERTIES_BY_EMAIL: Record<string, Array<{ id: string; name: string }>> = {
  'sunset@propertyflow.com': [
    { id: 'prop-001', name: 'Beach House Alpha' },
    { id: 'prop-002', name: 'City Apartment Downtown' },
    { id: 'prop-003', name: 'Country Villa Estate' },
  ],
  'ocean@propertyflow.com': [
    { id: 'prop-004', name: 'Lakeside Cottage' },
    { id: 'prop-005', name: 'Urban Loft Modern' },
  ],
};

const ALL_PROPERTIES = [
  { id: 'prop-001', name: 'Beach House Alpha' },
  { id: 'prop-002', name: 'City Apartment Downtown' },
  { id: 'prop-003', name: 'Country Villa Estate' },
  { id: 'prop-004', name: 'Lakeside Cottage' },
  { id: 'prop-005', name: 'Urban Loft Modern' },
];

function getCurrentUserEmail(): string | null {
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key) continue;

      const value = localStorage.getItem(key);
      if (!value) continue;

      if (value.includes('sunset@propertyflow.com')) {
        return 'sunset@propertyflow.com';
      }

      if (value.includes('ocean@propertyflow.com')) {
        return 'ocean@propertyflow.com';
      }
    }
  } catch {
    return null;
  }

  return null;
}

const Dashboard: React.FC = () => {
  const properties = useMemo(() => {
    const email = getCurrentUserEmail();
    return email ? PROPERTIES_BY_EMAIL[email] : ALL_PROPERTIES;
  }, []);

  const [selectedProperty, setSelectedProperty] = useState(properties[0].id);

  useEffect(() => {
    if (!properties.some((property) => property.id === selectedProperty)) {
      setSelectedProperty(properties[0].id);
    }
  }, [properties, selectedProperty]);

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">
          Property Management Dashboard
        </h1>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Revenue Overview</h2>
              <p className="text-gray-600 mt-1">Monthly performance insights for your properties</p>
            </div>

            <div>
              <label htmlFor="property-select" className="block text-sm font-medium text-gray-700 mb-2">
                Select Property
              </label>
              <select
                id="property-select"
                value={selectedProperty}
                onChange={(event) => setSelectedProperty(event.target.value)}
                className="block w-64 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              >
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <RevenueSummary propertyId={selectedProperty} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
