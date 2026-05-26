import React from 'react';
import { CheckCircle, Clock, Truck, Package, XCircle } from 'lucide-react';

const OrderTimeline = ({ orderStatus, statusHistory = [] }) => {
  const steps = [
    { key: 'Pending', label: 'Order Placed', icon: Clock, desc: 'Your order has been submitted and is awaiting approval.' },
    { key: 'Processing', label: 'Processing', icon: Package, desc: 'We are preparing your items and packing them securely.' },
    { key: 'Shipped', label: 'Shipped', icon: Truck, desc: 'Your package is on its way. Track information will update soon.' },
    { key: 'Delivered', label: 'Delivered', icon: CheckCircle, desc: 'The package has arrived at its destination successfully.' },
  ];

  // Helper to determine step status
  const getStepState = (stepKey, currentIndex) => {
    if (orderStatus === 'Cancelled') {
      return 'cancelled';
    }

    const orderStatusesOrder = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    const currentStatusIndex = orderStatusesOrder.indexOf(orderStatus);
    const stepIndex = orderStatusesOrder.indexOf(stepKey);

    if (stepIndex < currentStatusIndex) {
      return 'completed';
    } else if (stepIndex === currentStatusIndex) {
      return 'current';
    } else {
      return 'upcoming';
    }
  };

  const getHistoryNote = (stepKey) => {
    const record = statusHistory.find(h => h.status === stepKey);
    if (record) {
      return {
        date: new Date(record.updatedAt).toLocaleString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        note: record.note
      };
    }
    return null;
  };

  if (orderStatus === 'Cancelled') {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-2xl p-6 flex items-start space-x-4">
        <div className="p-2 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-full">
          <XCircle size={28} />
        </div>
        <div>
          <h4 className="font-bold text-red-800 dark:text-red-400 text-lg">Order Cancelled</h4>
          <p className="text-sm text-red-600 dark:text-red-500/80 mt-1">
            This order has been cancelled and refunded. If you have questions, please reach out to support.
          </p>
          {statusHistory.length > 0 && (
            <span className="inline-block text-xs font-semibold text-slate-500 mt-2 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded">
              Cancelled on: {new Date(statusHistory[statusHistory.length - 1].updatedAt).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
      {steps.map((step) => {
        const Icon = step.icon;
        const state = getStepState(step.key);
        const history = getHistoryNote(step.key);

        return (
          <div key={step.key} className="flex items-start space-x-4 relative">
            
            {/* Step Node Icon */}
            <div
              className={`relative z-10 flex items-center justify-center h-12 w-12 rounded-full border-2 shadow-sm transition-all ${
                state === 'completed'
                  ? 'bg-emerald-500 border-emerald-500 text-white dark:bg-emerald-600 dark:border-emerald-600'
                  : state === 'current'
                  ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse'
                  : 'bg-white border-slate-300 text-slate-400 dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <Icon size={20} />
            </div>

            {/* Step content */}
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline">
                <h4
                  className={`font-bold text-base transition-colors ${
                    state === 'current'
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : state === 'completed'
                      ? 'text-slate-800 dark:text-slate-200'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {step.label}
                </h4>
                {history && (
                  <span className="text-xs font-semibold text-slate-400 mt-0.5 sm:mt-0">
                    {history.date}
                  </span>
                )}
              </div>
              <p
                className={`text-sm mt-1 leading-relaxed ${
                  state === 'completed' || state === 'current'
                    ? 'text-slate-600 dark:text-slate-400'
                    : 'text-slate-400 dark:text-slate-600'
                }`}
              >
                {step.desc}
              </p>
              {history && history.note && (
                <div className="mt-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/50 inline-block">
                  Update: {history.note}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTimeline;
