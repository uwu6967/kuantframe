import { Box, Image, Text } from "@mantine/core";
import { TauriTypes } from "$types";
import { useTranslateModals } from "@hooks/useTranslate.hook";
import { LocalizedDynamicMessage } from "@components/Shared/LocalizedDynamicMessage";
import { DetailsSection } from "../../../ItemDetails/Section";
import classes from "../../../ItemDetails/Details.module.css";

/** One attribute line of a roll: lit marker + ivory text when the riven has it. */
const RenderAttribute = (key: React.Key, label: string, match: boolean) => {
  return (
    <Box key={key} className={classes.rollAttr} data-match={match}>
      <span className={classes.rollMark} aria-hidden="true" />
      <LocalizedDynamicMessage
        textProps={{
          ["data-match"]: match,
          className: classes.rollText,
        }}
        tokens={[
          {
            pattern: /<([A-Z0-9_]+)>/,
            render: (m) => <Image src={`/damageTypes/${m[1]}.png`} h={16} w="auto" fit="contain" mr={2} />,
          },
        ]}
        message={label}
      />
    </Box>
  );
};
interface ToleratedNegativeAttribute {
  label: string;
  matches: boolean;
}

interface ValidRoll {
  optional: ToleratedNegativeAttribute[];
  required: ToleratedNegativeAttribute[];
}

interface RollEvaluation {
  tolerated_negative_attributes: ToleratedNegativeAttribute[];
  valid_rolls: ValidRoll[];
}
interface Properties {
  roll_evaluation: RollEvaluation;
}

export type RollEvaluationTabProps = {
  value: TauriTypes.StockRiven<Properties> | undefined;
};

export function RollEvaluationTab({ value }: RollEvaluationTabProps) {
  if (!value) return <></>;
  // Translate general
  const useTranslate = (key: string, context?: { [key: string]: any }, i18Key?: boolean) =>
    useTranslateModals(`riven_details.tabs.roll_evaluation.${key}`, { ...context }, i18Key);

  const mandatoryLabel = useTranslate("labels.mandatory");
  const optionalLabel = useTranslate("labels.optional");

  return (
    <DetailsSection
      title={useTranslate("labels.best_attributes")}
      actions={
        <Box className={classes.headControls}>
          <span className="kf-chip" data-kf-led data-roll="mandatory">
            {mandatoryLabel}
          </span>
          <span className="kf-chip" data-kf-led data-roll="optional">
            {optionalLabel}
          </span>
        </Box>
      }
      className={classes.rollSection}
    >
      <Box className={classes.rollLayout}>
        <Box className={classes.rolls}>
          {value.properties.roll_evaluation?.valid_rolls.map((rollSet, i) => (
            <Box key={i} className={classes.roll}>
              <Text className={`kf-num ${classes.rollIndex}`}>{String(i + 1).padStart(2, "0")}</Text>
              {rollSet.required.length > 0 && (
                <Box className={classes.rollBlock} data-roll="mandatory" title={mandatoryLabel}>
                  {rollSet.required.map((attr, idx) => RenderAttribute(idx, attr.label, attr.matches))}
                </Box>
              )}
              {rollSet.optional.length > 0 && (
                <Box className={classes.rollBlock} data-roll="optional" title={optionalLabel}>
                  {rollSet.optional.map((attr, idx) => RenderAttribute(idx, attr.label, attr.matches))}
                </Box>
              )}
            </Box>
          ))}
        </Box>
        <Box className={classes.rollNegatives}>
          <Text className={`kf-label ${classes.rollNegativesTitle}`}>{useTranslate("labels.best_bad_attributes")}</Text>
          <Box className={classes.rollBlock} data-roll="negative">
            {value.properties.roll_evaluation?.tolerated_negative_attributes.map((attr, idx) => RenderAttribute(idx, attr.label, attr.matches))}
          </Box>
        </Box>
      </Box>
    </DetailsSection>
  );
}
