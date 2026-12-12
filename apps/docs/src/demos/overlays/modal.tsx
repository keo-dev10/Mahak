'use client';

import { Button, Modal, ModalClose } from '@keo/ui';

export default function ModalDemo() {
  return (
    <Modal
      trigger={<Button variant="danger">حذف حساب</Button>}
      title="حذف حساب کاربری"
      description="این کار قابل بازگشت نیست و همه‌ی سفارش‌های شما پاک می‌شود."
      footer={
        <>
          <ModalClose asChild>
            <Button variant="danger">بله، حذف شود</Button>
          </ModalClose>
          <ModalClose asChild>
            <Button variant="secondary">انصراف</Button>
          </ModalClose>
        </>
      }
    >
      <p>برای ادامه، یکی از دو گزینه را انتخاب کنید.</p>
    </Modal>
  );
}
