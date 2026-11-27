
import PropTypes from 'prop-types';

const SwissBracket = ({ results }) => {
  const matchGroups = results.reduce((groups, result) => {
    const pair = result.currentPair;

    if (pair == null) {
      return groups;
    }

    if (!groups[pair]) {
      groups[pair] = [];
    }

    groups[pair].push(result);

    return groups;
  }, {});

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-ionized-blue border-b-2 border-ionized-blue pb-2">
          Matches
        </h2>

        {Object.keys(matchGroups).map((pairKey) => (
          <div
            key={pairKey}
            className="bg-space-dark p-4 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 outline outline-starlight-white"
          >
            <div className="p-2 text-starlight-white text-xl font-semibold border-b border-metallic-grey">
              {matchGroups[pairKey].length === 2 ? (
                <span>
                  {matchGroups[pairKey][0].name}
                  {' - '}
                  {matchGroups[pairKey][1].name}
                </span>
              ) : (
                <span>
                  {matchGroups[pairKey][0].name}
                </span>
              )}
            </div>

            <div className="p-2 text-starlight-white text-xl font-semibold">
              <span>
                Status:{' '}
                {matchGroups[pairKey][0].matchTime || 'TBD'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

SwissBracket.propTypes = {
  results: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      currentPair: PropTypes.oneOfType([
        PropTypes.number,
        PropTypes.string,
      ]),
      points: PropTypes.number.isRequired,
      matchesPlayed: PropTypes.number.isRequired,
      matchTime: PropTypes.string,
    })
  ).isRequired,
};

export default SwissBracket;
