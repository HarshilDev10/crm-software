import React from 'react';

// Card Skeleton
export const CardSkeleton = ({ count = 1 }) => (
  <>
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white p-5 rounded-2xl shadow-md border border-gray-100 animate-pulse"
      >
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/3"></div>
      </div>
    ))}
  </>
);

// Table Skeleton
export const TableSkeleton = ({ rows = 5, cols = 6 }) => (
  <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
    <table className="w-full">
      <thead className="bg-gray-100">
        <tr>
          {Array.from({ length: cols }).map((_, idx) => (
            <th key={idx} className="p-3">
              <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto"></div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
            {Array.from({ length: cols }).map((_, colIdx) => (
              <td key={colIdx} className="p-3">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// List Item Skeleton
export const ListItemSkeleton = ({ count = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white p-4 rounded-xl border border-gray-200 animate-pulse"
      >
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// Dashboard Stats Skeleton
export const StatsSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: 4 }).map((_, idx) => (
      <div
        key={idx}
        className="p-5 bg-white rounded-2xl shadow-md border border-gray-100 animate-pulse"
      >
        <div className="flex justify-between items-center">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4"></div>
          </div>
          <div className="h-12 w-12 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    ))}
  </div>
);

// Form Skeleton
export const FormSkeleton = ({ fields = 5 }) => (
  <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-200 animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
    <div className="space-y-4">
      {Array.from({ length: fields }).map((_, idx) => (
        <div key={idx}>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded w-full"></div>
        </div>
      ))}
    </div>
    <div className="flex gap-3 mt-6 justify-center">
      <div className="h-10 bg-gray-200 rounded w-24"></div>
      <div className="h-10 bg-gray-200 rounded w-24"></div>
    </div>
  </div>
);

// Loading Spinner
export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${sizes[size]} border-b-2 border-blue-600 rounded-full animate-spin`}
      ></div>
    </div>
  );
};

// Inline Loading
export const InlineLoader = ({ text = 'Loading...' }) => (
  <div className="flex items-center justify-center py-8">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
      <p className="text-sm text-gray-600">{text}</p>
    </div>
  </div>
);

export default {
  CardSkeleton,
  TableSkeleton,
  ListItemSkeleton,
  StatsSkeleton,
  FormSkeleton,
  LoadingSpinner,
  InlineLoader
};