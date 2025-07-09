import { StyledEngineProvider } from '@mui/material/styles';
import { DataGrid } from '@mui/x-data-grid';

const StyledDataGrid = (props) => {
  return (
    <StyledEngineProvider injectFirst>
      <DataGrid {...props} />
    </StyledEngineProvider>
  );
};

export default StyledDataGrid;