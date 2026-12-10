
import { paymentMethodsTypes } from "@/types";
import React from "react";

interface PaymentsDetailsProps {
    paymentMethod: paymentMethodsTypes | undefined;
}

export const PaymentsDetails: React.FC<PaymentsDetailsProps> = ({ paymentMethod }) => {


    if (!paymentMethod) {
        return null;
    }

    return (
        <div className="mt-4 p-4 border rounded-lg bg-gray-50">
            <h4 className="text-lg font-semibold mb-3 text-gray-700">جزئیات حساب</h4>
            <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b last:border-b-0">
                    <span className="text-md font-medium text-gray-700">نام</span>
                    <span className="font-medium text-gray-800">{paymentMethod.firstName}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b last:border-b-0">
                    <span className="text-md font-medium text-gray-700">نام خانوادگی</span>
                    <span className="font-medium text-gray-800">{paymentMethod.lastName}</span>
                </div>
                {paymentMethod.shebaNumber && (
                    <div className="flex justify-between items-center py-2 border-b last:border-b-0">
                        <span className="text-md font-medium text-gray-700">شماره شبا</span>
                        <span className="font-medium text-gray-800">{paymentMethod.shebaNumber}</span>
                    </div>
                )}
                {paymentMethod.cardNumber && (
                    <div className="flex justify-between items-center py-2 border-b last:border-b-0">
                        <span className="text-md font-medium text-gray-700">شماره کارت</span>
                        <span className="font-medium text-gray-800">{paymentMethod.cardNumber}</span>
                    </div>
                )}
            </div>
        </div>
    );
};
