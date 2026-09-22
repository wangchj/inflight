import { Box, Select, Stack, useComputedColorScheme } from "@mantine/core";
import Monaco from "./monaco";
import { Request } from "types/request";
import { set } from "renderer/utils/set";
import { updateRequest } from "renderer/utils/update-request";

export default function RequestBody({request}: {request: Request}) {
  const colorScheme = useComputedColorScheme('dark')

  return (
    <Stack style={{width: '100%', height: '100%'}}>
      {/* <Box px="md" style={{flexGrow: 0, paddingBottom: '2px'}} hidden>
        <Select
          placeholder="Pick value"
          data={['None', 'JSON']}
          size="xs"
        />
      </Box> */}

      <div style={{flexGrow: 1}}>
        <Monaco
          defaultLanguage="json"
          value={request.body ?? ''}
          onChange={value => {
            updateRequest(set, 'body', value);
          }}
          options={{
            minimap: {enabled: false},
            automaticLayout: true,
            wordWrap: 'on',
          }}
          theme={colorScheme === 'light' ? 'light' : 'vs-dark'}
        />
      </div>
    </Stack>
  )
}
