import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';

interface PagePlaceholderProps {
  title: string;
  description: string;
  stageLabel: string;
}

export function PagePlaceholder({
  title,
  description,
  stageLabel,
}: PagePlaceholderProps) {
  return (
    <Card>
      <CardContent sx={{ p: 4 }}>
        <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
          <Chip label={stageLabel} size="small" color="primary" variant="outlined" />
          <Typography variant="h5">{title}</Typography>
          <Typography color="text.secondary">{description}</Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
