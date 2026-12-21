import { useState, useCallback } from "react";
import { Modal, Stack, Text, Button, Row } from "@app/ui";

interface UseConfirmationOptions {
  title?: string;
  description?: string;
  successTitle?: string;
  cancelTitle?: string;
}

export const useConfirmation = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [options, setOptions] = useState<UseConfirmationOptions>({});
  const [resolveRef, setResolveRef] = useState<((value: boolean) => void) | null>(null);

  const confirm = useCallback((confirmOptions: UseConfirmationOptions = {}): Promise<boolean> => {
    setOptions(confirmOptions);
    setIsModalOpen(true);

    return new Promise<boolean>((resolve) => {
      setResolveRef(() => resolve);
    });
  }, []);

  const handleSuccess = useCallback(() => {
    setIsModalOpen(false);
    if (resolveRef) {
      resolveRef(true);
      setResolveRef(null);
    }
  }, [resolveRef]);

  const handleCancel = useCallback(() => {
    setIsModalOpen(false);
    if (resolveRef) {
      resolveRef(false);
      setResolveRef(null);
    }
  }, [resolveRef]);

  const ConfirmationModalComponent = (
    <Modal
      isOpen={isModalOpen}
      onRequestClose={handleCancel}
      title={options.title || "Confirmation"}
      size="sm"
    >
      <Stack className="gap-6">
        <Text variant="body">{options.description || "Are you sure you want to proceed?"}</Text>
        <Row className="gap-3 justify-end">
          <Button variant="outline" onClick={handleCancel}>
            {options.cancelTitle || "Cancel"}
          </Button>
          <Button variant="destructive" onClick={handleSuccess}>
            {options.successTitle || "Proceed"}
          </Button>
        </Row>
      </Stack>
    </Modal>
  );

  return { confirm, ConfirmationModalComponent };
};
