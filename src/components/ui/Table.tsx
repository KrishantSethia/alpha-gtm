'use client';

import { ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import { Badge, StatusBadge, VipBadge, PathBadge } from './Badge';
import { Lead } from '@/lib/types';

interface Column<T> {
  key: string;
  header: string;
  width?: string;
  render?: (item: T) => ReactNode;
}

interface TableProps<T extends { id: string }> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (item: T) => void;
  selectedId?: string;
  highlightedIds?: Set<string>;
  highlightColor?: 'green' | 'amber';
  loading?: boolean;
  emptyMessage?: string;
}

export function Table<T extends { id: string }>({
  data,
  columns,
  onRowClick,
  selectedId,
  highlightedIds = new Set(),
  highlightColor = 'green',
  loading = false,
  emptyMessage = 'No data available',
}: TableProps<T>) {
  if (loading) {
    return (
      <div className="bg-surface rounded-card border border-border overflow-hidden">
        <div className="animate-pulse">
          <div className="h-12 bg-surfaceLight border-b border-border" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 border-b border-border flex items-center px-4 gap-4">
              <div className="h-4 bg-surfaceLight rounded w-1/4" />
              <div className="h-4 bg-surfaceLight rounded w-1/3" />
              <div className="h-4 bg-surfaceLight rounded w-1/5" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-surface rounded-card border border-border p-8 text-center">
        <p className="text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  const highlightClass = highlightColor === 'green' 
    ? 'bg-success/10 border-l-2 border-l-success'
    : 'bg-warning/10 border-l-2 border-l-warning';

  return (
    <div className="bg-surface rounded-card border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-surfaceLight border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider ${col.width || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => {
              const isHighlighted = highlightedIds.has(item.id);
              const isSelected = selectedId === item.id;
              
              return (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: 1,
                    backgroundColor: isHighlighted 
                      ? (highlightColor === 'green' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)')
                      : 'transparent'
                  }}
                  transition={{ 
                    opacity: { duration: 0.3, delay: index * 0.02 },
                    backgroundColor: { duration: 0.5 }
                  }}
                  onClick={() => onRowClick?.(item)}
                  className={`
                    border-b border-border transition-colors
                    ${onRowClick ? 'cursor-pointer hover:bg-surfaceLight/50' : ''}
                    ${isSelected ? 'bg-primary/10' : ''}
                    ${isHighlighted ? highlightClass : ''}
                  `}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-sm text-gray-300">
                      {col.render ? col.render(item) : (item as any)[col.key]}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Pre-configured Lead Table
interface LeadTableProps {
  leads: Lead[];
  onRowClick?: (lead: Lead) => void;
  selectedId?: string;
  highlightedIds?: Set<string>;
  highlightColor?: 'green' | 'amber';
  showPath?: boolean;
  compact?: boolean;
}

export function LeadTable({
  leads,
  onRowClick,
  selectedId,
  highlightedIds,
  highlightColor,
  showPath = true,
  compact = false,
}: LeadTableProps) {
  const columns: Column<Lead>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (lead) => (
        <div>
          <div className="font-medium text-white flex items-center gap-2">
            {lead.name}
            {lead.isVip && <VipBadge />}
          </div>
          <div className="text-xs text-gray-500">{lead.title}</div>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      render: (lead) => (
        <div>
          <div className="text-white">{lead.company}</div>
          {!compact && <div className="text-xs text-gray-500">{lead.industry || 'Technology'}</div>}
        </div>
      ),
    },
    ...(showPath ? [{
      key: 'path',
      header: 'Path',
      width: 'w-20',
      render: (lead: Lead) => lead.path ? <PathBadge path={lead.path} /> : <span className="text-gray-500">-</span>,
    }] : []),
    {
      key: 'confidenceScore',
      header: 'Confidence',
      width: 'w-28',
      render: (lead) => (
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-surfaceLight rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                lead.confidenceScore >= 90 ? 'bg-success' : 
                lead.confidenceScore >= 70 ? 'bg-primary' : 'bg-warning'
              }`}
              style={{ width: `${lead.confidenceScore}%` }}
            />
          </div>
          <span className="text-xs text-gray-400">{lead.confidenceScore}%</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: 'w-32',
      render: (lead) => <StatusBadge status={lead.status} />,
    },
  ];

  return (
    <Table
      data={leads}
      columns={columns}
      onRowClick={onRowClick}
      selectedId={selectedId}
      highlightedIds={highlightedIds}
      highlightColor={highlightColor}
    />
  );
}
