#/bin/bash
set -e
set -x

source $1

data_dir="${data_dir:-/data}/$name"
repo_dir="${repo_dir:-/tmp/repo}"
source_file="$data_dir/source/input.osm.pbf"
source_file_highways="$data_dir/source/input-highways.osm.pbf"
geojson_destination="$data_dir/cities/"
source_file_sacred="$data_dir/source/input-sacred.osm.pbf"
sacred_split_dir="$data_dir/sacred_split"
sacred_destination="$data_dir/sacred/"

# Function to send notification on failure
send_notification() {
    local error_message="$1"
    rm -rf $data_dir
    echo "Removing $data_dir"
    echo "$error_message" | scripts/send_notification.sh
}

# Trap errors and call send_notification function
trap 'send_notification "An error occurred in the script: $BASH_COMMAND"; exit 1' ERR

mkdir -p $(dirname $source_file)

wget -c -O $source_file $osm_url
echo "Removing all non-highway parts"
osmium tags-filter -O -o $source_file_highways $source_file w/highway
#rm $source_file
echo "Generating osmium configs for $cities_file"
python python/one_offs.py generate-osmium-configs $cities_file $data_dir $source_file_highways
echo "Extracting city pbf-s"
bash $data_dir/run.sh

mkdir -p $geojson_destination
rm -f $geojson_destination/*.*json
echo "Iterating through all city extracts"
export geojson_destination="$geojson_destination"

function get_streets() {
    local f=$1
    local filename=$(basename -- "$f")
    local key="${filename%%.*}"
    osmium export $f -f geojsonseq -x print_record_separator=false -O -o /dev/stdout | grep LineString | python python/run.py /dev/stdin $geojson_destination/$key 2020-12-21

}
export -f get_streets
ls $data_dir/pbf/*.osm.pbf | parallel get_streets
cp $data_dir/tree.geojson $geojson_destination # add subdivision plan

# Old & sacred places: places of worship, historic features, cemeteries and
# mapped graves, split per city with the same extract tree as the streets.
echo "Extracting sacred and historic features"
osmium tags-filter -O -o $source_file_sacred $source_file \
    nwr/amenity=place_of_worship nwr/historic nwr/landuse=cemetery nwr/amenity=grave_yard w/cemetery=grave
python python/one_offs.py generate-osmium-configs $cities_file $sacred_split_dir $source_file_sacred
bash $sacred_split_dir/run.sh
mkdir -p $sacred_destination
export sacred_destination cities_file

function get_sacred() {
    local f=$1
    local filename=$(basename -- "$f")
    local key="${filename%%.*}"
    local tmp="$sacred_destination/$key.full.json"
    # One city failing must not sink the monthly run; it just keeps last month's file.
    osmium export $f -f geojsonseq -x print_record_separator=false -a type,id -O -o /dev/stdout \
        | python python/sacred.py /dev/stdin $cities_file $key $tmp \
        && python scripts/sacred/compact.py $tmp $sacred_destination/$key.sacred.json \
        || echo "sacred: failed for $key"
    rm -f $tmp
}
export -f get_sacred
ls $sacred_split_dir/pbf/*.osm.pbf | parallel get_sacred

scripts/clone_and_commit.sh $geojson_destination $cities_file $repo_dir $sacred_destination
echo "All done, cleaning up"
rm -rf $data_dir

echo "Hello, your new PR for solsticestreets data should be ready. Have a look at https://github.com/sztanko/solsticestreets/pulls" | scripts/send_notification.sh
