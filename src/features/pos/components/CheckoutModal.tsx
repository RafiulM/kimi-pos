import React, { useState } from 'react';
import { CreditCard, Banknote, Check, Printer } from 'lucide-react';
import { Modal } from '../../../shared/components/ui/Modal';
import { Button } from '../../../shared/components/ui/Button';
import { useCartStore } from '../stores/cartStore';
import { useOrderStore } from '../../orders/stores/orderStore';
import { formatCurrency } from '../../../shared/utils/formatters';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  subtotal: number;
  tax: number;
  total: number;
}

type PaymentMethod = 'cash' | 'card';
type CheckoutStep = 'payment' | 'processing' | 'success';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  subtotal,
  tax,
  total,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [step, setStep] = useState<CheckoutStep>('payment');
  const [orderNumber, setOrderNumber] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  const { items, clearCart } = useCartStore();
  const { addOrder } = useOrderStore();

  const handlePayment = async () => {
    setStep('processing');

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const order = addOrder({
      items: [...items],
      subtotal,
      tax,
      total,
      paymentMethod,
    });

    setOrderNumber(order.orderNumber);
    setStep('success');
    clearCart();
  };

  const handleClose = () => {
    setStep('payment');
    setPaymentMethod('cash');
    setCashReceived('');
    onClose();
  };

  const cashReceivedNum = parseFloat(cashReceived) || 0;
  const change = cashReceivedNum - total;

  const renderPaymentStep = () => (
    <div className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Tax (8%)</span>
          <span>{formatCurrency(tax)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
          <span>Total</span>
          <span className="text-primary-600">{formatCurrency(total)}</span>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">Select Payment Method</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setPaymentMethod('cash')}
            className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-colors ${
              paymentMethod === 'cash'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <Banknote className="w-5 h-5" />
            Cash
          </button>
          <button
            onClick={() => setPaymentMethod('card')}
            className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition-colors ${
              paymentMethod === 'card'
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            Card
          </button>
        </div>
      </div>

      {paymentMethod === 'cash' && (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Cash Received
          </label>
          <input
            type="number"
            value={cashReceived}
            onChange={(e) => setCashReceived(e.target.value)}
            placeholder="Enter amount"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {cashReceivedNum > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Change</span>
              <span className={change >= 0 ? 'text-green-600 font-medium' : 'text-red-600'}>
                {formatCurrency(change)}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="secondary" onClick={handleClose} className="flex-1">
          Cancel
        </Button>
        <Button
          onClick={handlePayment}
          className="flex-1"
          disabled={paymentMethod === 'cash' && cashReceivedNum < total}
        >
          Complete Payment
        </Button>
      </div>
    </div>
  );

  const renderProcessingStep = () => (
    <div className="py-8 text-center">
      <div className="animate-spin w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto mb-4" />
      <p className="text-lg font-medium text-gray-900">Processing payment...</p>
    </div>
  );

  const renderSuccessStep = () => (
    <div className="py-6 text-center space-y-6">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
        <Check className="w-8 h-8 text-green-600" />
      </div>

      <div>
        <h3 className="text-xl font-bold text-gray-900">Payment Successful!</h3>
        <p className="text-gray-600 mt-1">Order #{orderNumber}</p>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg text-left space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Payment Method</span>
          <span className="font-medium">{paymentMethod === 'cash' ? 'Cash' : 'Card'}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Amount Paid</span>
          <span className="font-medium">{formatCurrency(total)}</span>
        </div>
        {paymentMethod === 'cash' && cashReceivedNum > total && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Change</span>
            <span className="font-medium text-green-600">{formatCurrency(cashReceivedNum - total)}</span>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={handleClose} className="flex-1">
          Close
        </Button>
        <Button onClick={() => {}} className="flex-1">
          <Printer className="w-4 h-4 mr-2" />
          Print Receipt
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={step === 'payment' ? handleClose : () => {}}
      title={step === 'success' ? undefined : 'Checkout'}
      size="md"
    >
      {step === 'payment' && renderPaymentStep()}
      {step === 'processing' && renderProcessingStep()}
      {step === 'success' && renderSuccessStep()}
    </Modal>
  );
};
