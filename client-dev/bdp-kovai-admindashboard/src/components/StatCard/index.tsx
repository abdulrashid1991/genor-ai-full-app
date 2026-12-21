import { Card, CardBody, Text, Row } from "@app/ui";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  iconBgColor?: string;
  iconColor?: string;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  iconBgColor = "bg-brand-accent/10",
  iconColor = "text-brand-accent",
}: StatCardProps) {
  return (
    <Card
      className="bg-surface! border! border-border! rounded-md! shadow-sm! hover:shadow-md! transition-shadow! duration-200!"
      data-testid="stat_card_001"
    >
      <CardBody className="p-4!">
        <Row className="justify-between! items-start! mb-3!">
          <div className={`w-10! h-10! ${iconBgColor} rounded-md! flex! items-center! justify-center!`}>
            <Icon className={`w-5! h-5! ${iconColor}`} />
          </div>
          {trend && (
            <div
              className={`px-2! py-1! text-xs! rounded! font-medium! ${
                trend.isPositive
                  ? "bg-status-success/10! text-status-success!"
                  : "bg-status-error/10! text-status-error!"
              }`}
            >
              {trend.isPositive ? "+" : ""}
              {trend.value}%
            </div>
          )}
        </Row>
        <Text className="text-2xl! font-bold! text-content! mb-1!">{value}</Text>
        <Text className="text-xs! font-medium! text-content-secondary! uppercase!">{label}</Text>
      </CardBody>
    </Card>
  );
}

// bde_lmsp_component_stat_card_001_version: 1.0.0
